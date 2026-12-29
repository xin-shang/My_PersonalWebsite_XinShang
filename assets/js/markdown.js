/**
 * 文稿接口：读取标准 Markdown，拆出 front matter，再转成页面 HTML。
 * 项目与文章详情页都只消费转换后的结果。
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

function safeUrl(url) {
        const value = String(url || '').trim();
        if (!value) {
                return '';
        }
        if (/^(https?:|mailto:|\/|\.\/|\.\.\/|#)/i.test(value)) {
                return value;
        }
        if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
                return '';
        }
        return value;
}

function renderInline(text) {
        const slots = [];
        const stash = (html) => {
                slots.push(html);
                return `\u0000${slots.length - 1}\u0000`;
        };

        let source = String(text);

        source = source.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${escapeHtml(code)}</code>`));
        source = source.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, alt, url, title) => {
                const href = safeUrl(url);
                if (!href) {
                        return alt;
                }
                const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
                return stash(`<img src="${escapeHtml(href)}" alt="${escapeHtml(alt)}"${titleAttr}>`);
        });
        source = source.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, label, url, title) => {
                const href = safeUrl(url);
                if (!href) {
                        return label;
                }
                const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
                return stash(`<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"${titleAttr}>${escapeHtml(label)}</a>`);
        });
        source = source.replace(/<(https?:\/\/[^>\s]+)>/g, (_, url) => {
                const href = safeUrl(url);
                return href ? stash(`<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`) : url;
        });

        let html = escapeHtml(source)
                .replace(/~~([^~]+)~~/g, '<del>$1</del>')
                .replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>')
                .replace(/___([^_]+)___/g, '<strong><em>$1</em></strong>')
                .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                .replace(/__([^_]+)__/g, '<strong>$1</strong>')
                .replace(/\*([^*]+)\*/g, '<em>$1</em>')
                .replace(/_([^_]+)_/g, '<em>$1</em>');

        return html.replace(/\u0000(\d+)\u0000/g, (_, index) => slots[Number(index)]);
}

function isTableDivider(line) {
        return /^\s*\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/.test(line);
}

function splitTableRow(line) {
        return line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map((cell) => cell.trim());
}

function renderMarkdown(markdown) {
        const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
        const html = [];
        let index = 0;
        let listType = '';

        function closeList() {
                if (listType) {
                        html.push(listType === 'ol' ? '</ol>' : '</ul>');
                        listType = '';
                }
        }

        while (index < lines.length) {
                const line = lines[index];

                const fenceOpen = line.match(/^\s*(```|~~~)/);
                if (fenceOpen) {
                        closeList();
                        const fence = fenceOpen[1];
                        const fenceLines = [];
                        index += 1;
                        while (index < lines.length && !lines[index].trim().startsWith(fence)) {
                                fenceLines.push(lines[index]);
                                index += 1;
                        }
                        html.push(`<pre><code>${escapeHtml(fenceLines.join('\n'))}</code></pre>`);
                        index += 1;
                        continue;
                }

                if (/^\s*$/.test(line)) {
                        closeList();
                        index += 1;
                        continue;
                }

                if (/^\s{0,3}((-\s*){3,}|(\*\s*){3,}|(_\s*){3,})$/.test(line)) {
                        closeList();
                        html.push('<hr>');
                        index += 1;
                        continue;
                }

                const heading = line.match(/^(#{1,6})\s+(.*)$/);
                if (heading) {
                        closeList();
                        const level = heading[1].length;
                        html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
                        index += 1;
                        continue;
                }

                if (index + 1 < lines.length && /^=+\s*$/.test(lines[index + 1]) && line.trim()) {
                        closeList();
                        html.push(`<h1>${renderInline(line.trim())}</h1>`);
                        index += 2;
                        continue;
                }

                if (index + 1 < lines.length && /^-+\s*$/.test(lines[index + 1]) && line.trim() && !line.trim().startsWith('|')) {
                        closeList();
                        html.push(`<h2>${renderInline(line.trim())}</h2>`);
                        index += 2;
                        continue;
                }

                if (line.includes('|') && index + 1 < lines.length && isTableDivider(lines[index + 1])) {
                        closeList();
                        const headers = splitTableRow(line);
                        index += 2;
                        const rows = [];
                        while (index < lines.length && lines[index].includes('|') && !/^\s*$/.test(lines[index])) {
                                rows.push(splitTableRow(lines[index]));
                                index += 1;
                        }
                        const headHtml = headers.map((cell) => `<th>${renderInline(cell)}</th>`).join('');
                        const bodyHtml = rows.map((row) => `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join('')}</tr>`).join('');
                        html.push(`<table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>`);
                        continue;
                }

                const quote = line.match(/^\s{0,3}>\s?(.*)$/);
                if (quote) {
                        closeList();
                        const quoted = [quote[1]];
                        index += 1;
                        while (index < lines.length && /^\s{0,3}>\s?/.test(lines[index])) {
                                quoted.push(lines[index].replace(/^\s{0,3}>\s?/, ''));
                                index += 1;
                        }
                        html.push(`<blockquote>${renderMarkdown(quoted.join('\n'))}</blockquote>`);
                        continue;
                }

                const unordered = line.match(/^\s*[-*+]\s+(.*)$/);
                if (unordered) {
                        if (listType !== 'ul') {
                                closeList();
                                html.push('<ul>');
                                listType = 'ul';
                        }
                        html.push(`<li>${renderInline(unordered[1])}</li>`);
                        index += 1;
                        continue;
                }

                const ordered = line.match(/^\s*\d+\.\s+(.*)$/);
                if (ordered) {
                        if (listType !== 'ol') {
                                closeList();
                                html.push('<ol>');
                                listType = 'ol';
                        }
                        html.push(`<li>${renderInline(ordered[1])}</li>`);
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
