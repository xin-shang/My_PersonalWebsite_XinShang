/**
 * 项目文稿接口：读取标准 Markdown，拆出 front matter，再转成页面 HTML。
 * 日后文章会按同样格式提交，详情页只消费转换后的结果。
*/

function escapeHtml(text) {
        return String(text)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
}

function parseFrontMatter(source) {
        const text = String(source || '').replace(/^\uFEFF/, '');
        const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
        if (!match) {
                return { meta: {}, body: text.trim() };
        }

        const meta = {};
        match[1].split(/\r?\n/).forEach((line) => {
                const separator = line.indexOf(':');
                if (separator === -1) {
                        return;
                }
                const key = line.slice(0, separator).trim();
                const value = line.slice(separator + 1).trim();
                if (key) {
                        meta[key] = value;
                }
        });

        return { meta, body: match[2].trim() };
}

function renderInline(text) {
        const codes = [];
        const withCodes = String(text).replace(/`([^`]+)`/g, (_, code) => {
                codes.push(`<code>${escapeHtml(code)}</code>`);
                return `\u0000${codes.length - 1}\u0000`;
        });

        return escapeHtml(withCodes)
                .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                .replace(/\*([^*]+)\*/g, '<em>$1</em>')
                .replace(/\u0000(\d+)\u0000/g, (_, index) => codes[Number(index)]);
}

function renderMarkdown(markdown) {
        const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
        const html = [];
        let index = 0;
        let inList = false;

        function closeList() {
                if (inList) {
                        html.push('</ul>');
                        inList = false;
                }
        }

        while (index < lines.length) {
                const line = lines[index];

                if (line.startsWith('```')) {
                        closeList();
                        const fence = [];
                        index += 1;
                        while (index < lines.length && !lines[index].startsWith('```')) {
                                fence.push(lines[index]);
                                index += 1;
                        }
                        html.push(`<pre><code>${escapeHtml(fence.join('\n'))}</code></pre>`);
                        index += 1;
                        continue;
                }

                if (/^\s*$/.test(line)) {
                        closeList();
                        index += 1;
                        continue;
                }

                const heading = line.match(/^(#{1,3})\s+(.*)$/);
                if (heading) {
                        closeList();
                        const level = heading[1].length;
                        html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
                        index += 1;
                        continue;
                }

                const listItem = line.match(/^\s*[-*]\s+(.*)$/);
                if (listItem) {
                        if (!inList) {
                                html.push('<ul>');
                                inList = true;
                        }
                        html.push(`<li>${renderInline(listItem[1])}</li>`);
                        index += 1;
                        continue;
                }

                closeList();
                html.push(`<p>${renderInline(line)}</p>`);
                index += 1;
        }

        closeList();
        return html.join('');
}

export function parseMarkdownDocument(source) {
        const parsed = parseFrontMatter(source);
        return {
                meta: parsed.meta,
                body: parsed.body,
                html: parsed.body ? renderMarkdown(parsed.body) : ''
        };
}
