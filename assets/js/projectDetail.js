import { fetchArticleData, fetchLanguageData, fetchMarkdown, assetUrl, siteRoot } from './fetchData.js';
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

function projectSlug() {
        if (document.body.dataset.projectSlug) {
                return document.body.dataset.projectSlug;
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
        const missing = window.languageData?.main?.project_missing || 'This project could not be found.';
        setText('project-detail-title', missing);
        document.title = missing;
        const body = document.getElementById('project-detail-body');
        if (body) {
                body.textContent = '';
        }
}

async function loadProjectArticle(project) {
        const lang = currentLang();
        const articlePath = textOf(project.article, lang);
        if (!articlePath) {
                return { meta: {}, body: '', html: '' };
        }

        const source = await fetchMarkdown(articlePath);
        return parseMarkdownDocument(source);
}

async function renderProject(project) {
        const lang = currentLang();
        const article = await loadProjectArticle(project);
        const name = article.meta.title || textOf(project.name, lang);
        const summary = textOf(project.summary, lang);
        const alt = textOf(project.alt, lang) || name;

        setText('project-detail-title', name);
        setText('project-detail-time', article.meta.date || project.time || '');
        setText('project-detail-summary', summary);

        const body = document.getElementById('project-detail-body');
        if (body) {
                body.innerHTML = article.html;
                body.hidden = !article.html;
                body.dataset.articleSrc = textOf(project.article, lang);
        }

        const image = document.getElementById('project-detail-cover');
        if (image) {
                image.src = assetUrl(project.cover);
                image.alt = alt;
        }

        const tagList = document.getElementById('project-detail-tags');
        if (tagList) {
                tagList.innerHTML = '';
                uniqueTagTexts(project.tags, lang).forEach((tag) => {
                        const item = document.createElement('span');
                        item.className = 'concent__tag_item project__tag';
                        item.textContent = tag;
                        tagList.appendChild(item);
                });
        }

        const externalLink = document.getElementById('project-detail-external');
        if (externalLink) {
                if (project.url) {
                        externalLink.hidden = false;
                        externalLink.href = project.url;
                        externalLink.target = '_blank';
                        externalLink.rel = 'noopener noreferrer';
                } else {
                        externalLink.hidden = true;
                        externalLink.removeAttribute('href');
                }
        }

        document.title = name ? `${name} | Xin Shang` : 'Xin Shang Website';

        let description = document.querySelector('meta[name="description"]');
        if (!description) {
                description = document.createElement('meta');
                description.setAttribute('name', 'description');
                document.head.appendChild(description);
        }
        description.setAttribute('content', summary || name);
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

        const project = (data.projects || []).find((item) => item.slug === projectSlug());
        if (!project) {
                renderMissing();
        } else {
                await renderProject(project);
        }

        document.querySelectorAll('.project-detail__back').forEach((link) => {
                link.href = `${siteRoot()}index.html#projects`;
        });

        window.isDataLoaded = true;
        document.dispatchEvent(new CustomEvent('contentRerendered'));
}

renderPage();

document.addEventListener('languageApplied', () => {
        renderPage();
});
