import { fetchArticleData, fetchLanguageData, fetchMarkdown, siteRoot } from './fetchData.js';
import { parseMarkdownDocument } from './markdown.js';

function currentLang() {
        return document.documentElement.lang === 'zh' ? 'zh' : 'en';
}

function textOf(field, lang = currentLang()) {
        if (field == null) {
                return '';
        }
        if (typeof field === 'string') {
                return field;
        }
        if (field.lang) {
                return field[field.lang] || '';
        }
        return field[lang] || '';
}

function uniqueTagTexts(tags, lang = currentLang()) {
        const seen = new Set();
        const result = [];

        (tags || []).forEach((tag) => {
                const text = (typeof tag === 'string' ? tag : textOf(tag, lang)).trim();
                if (!text || seen.has(text)) {
                        return;
                }
                seen.add(text);
                result.push(text);
        });

        return result;
}

function postSlug() {
        if (document.body.dataset.postSlug) {
                return document.body.dataset.postSlug;
        }
        const fileName = window.location.pathname.split('/').pop() || '';
        return fileName.replace(/\.html$/, '');
}

function setText(id, value) {
        const element = document.getElementById(id);
        if (element) {
                element.textContent = value || '';
        }
}

function categoryLabel(category) {
        const key = `post_category_${category}`;
        return window.languageData?.main?.[key] || category || '';
}

function fillFooter(data) {
        const lang = currentLang();
        const profile = data.profile || {};
        const links = profile.links || {};

        setText('footer-name', textOf(profile.name, lang));
        setText('footer-copyright', textOf(profile.copyright, lang));

        [
                ['footer-link-github', links.github],
                ['footer-link-stackoverflow', links.stackOverflow],
                ['footer-link-linkedin', links.linkedIn]
        ].forEach(([id, url]) => {
                const link = document.getElementById(id);
                if (!link) {
                        return;
                }
                if (url) {
                        link.hidden = false;
                        link.href = url;
                } else {
                        link.hidden = true;
                        link.removeAttribute('href');
                }
        });
}

function renderMissing() {
        const missing = window.languageData?.main?.post_missing || 'This article could not be found.';
        setText('post-detail-title', missing);
        document.title = missing;
        const body = document.getElementById('post-detail-body');
        if (body) {
                body.textContent = '';
        }
}

async function loadPostArticle(post) {
        const lang = currentLang();
        const articlePath = textOf(post.article, lang);
        if (!articlePath) {
                return { meta: {}, body: '', html: '' };
        }

        const source = await fetchMarkdown(articlePath);
        return parseMarkdownDocument(source);
}

async function renderPost(post) {
        const lang = currentLang();
        const article = await loadPostArticle(post);
        const title = article.meta.title || textOf(post.title, lang);
        const summary = textOf(post.summary, lang);

        setText('post-detail-title', title);
        setText('post-detail-time', article.meta.date || post.date || '');
        setText('post-detail-category', categoryLabel(post.category));
        setText('post-detail-summary', summary);

        const body = document.getElementById('post-detail-body');
        if (body) {
                body.innerHTML = article.html;
                body.hidden = !article.html;
                body.dataset.articleSrc = textOf(post.article, lang);
        }

        const tagList = document.getElementById('post-detail-tags');
        if (tagList) {
                tagList.innerHTML = '';
                uniqueTagTexts(post.tags, lang).forEach((tag) => {
                        const item = document.createElement('span');
                        item.className = 'concent__tag_item project__tag';
                        item.textContent = tag;
                        tagList.appendChild(item);
                });
        }

        document.title = title ? `${title} | Xin Shang` : 'Xin Shang Website';

        let description = document.querySelector('meta[name="description"]');
        if (!description) {
                description = document.createElement('meta');
                description.setAttribute('name', 'description');
                document.head.appendChild(description);
        }
        description.setAttribute('content', summary || title);
}

async function renderPage() {
        const data = window.articleData || await fetchArticleData();
        if (!data) {
                return;
        }

        window.articleData = data;
        fillFooter(data);

        const languageData = await fetchLanguageData(currentLang());
        if (languageData) {
                window.languageData = languageData;
        }

        const post = (data.posts || []).find((item) => item.slug === postSlug());
        if (!post) {
                renderMissing();
        } else {
                await renderPost(post);
        }

        document.querySelectorAll('.post-detail__back').forEach((link) => {
                link.href = `${siteRoot()}index.html#blogs`;
        });

        window.isDataLoaded = true;
        document.dispatchEvent(new CustomEvent('contentRerendered'));
}

renderPage();

document.addEventListener('languageApplied', () => {
        renderPage();
});
