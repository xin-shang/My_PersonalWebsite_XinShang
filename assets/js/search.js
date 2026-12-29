import { fetchArticleData, fetchMarkdown, siteRoot } from './fetchData.js';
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

function tagTexts(tags, lang = currentLang()) {
        return (tags || []).map((tag) => (typeof tag === 'string' ? tag : textOf(tag, lang)).trim()).filter(Boolean);
}

function isPlaceholderTitle(title) {
        return String(title || '').includes('标题要全显示');
}

function postHasBody(post) {
        return Boolean(
                (post._zhDoc && post._zhDoc.body) ||
                (post._enDoc && post._enDoc.body) ||
                textOf(post.body, 'zh') ||
                textOf(post.body, 'en')
        );
}

function isPublishablePost(post) {
        const titleZh = textOf(post.title, 'zh');
        const titleEn = textOf(post.title, 'en');
        if (!titleZh && !titleEn) {
                return false;
        }
        if (isPlaceholderTitle(titleZh) || isPlaceholderTitle(titleEn)) {
                return false;
        }
        return postHasBody(post);
}

async function hydratePosts(data) {
        const posts = data.posts || [];
        await Promise.all(posts.map(async (post) => {
                if (post._zhDoc && post._enDoc) {
                        return;
                }
                const [zhSource, enSource] = await Promise.all([
                        fetchMarkdown(textOf(post.article, 'zh')),
                        fetchMarkdown(textOf(post.article, 'en'))
                ]);
                post._zhDoc = parseMarkdownDocument(zhSource);
                post._enDoc = parseMarkdownDocument(enSource);
        }));
}

function languageText(key, fallback) {
        return window.languageData?.header?.[key] || window.languageData?.main?.[key] || fallback;
}

function applySearchLanguage() {
        const input = document.querySelector('.search__input');
        if (input) {
                input.placeholder = languageText('search_placeholder', 'Search');
        }
}

function matchesQuery(query, values) {
        const needle = query.toLowerCase();
        return values.some((value) => String(value || '').toLowerCase().includes(needle));
}

function collectResults(data, query) {
        const lang = currentLang();
        const results = [];

        (data.projects || []).forEach((project) => {
                const title = textOf(project.name, lang);
                const summary = textOf(project.summary, lang);
                const tags = tagTexts(project.tags, lang);
                if (!project.slug || !matchesQuery(query, [title, summary, ...tags])) {
                        return;
                }
                results.push({
                        type: languageText('search_type_project', 'Project'),
                        title,
                        summary,
                        href: `${siteRoot()}projects/${project.slug}.html`
                });
        });

        (data.posts || []).filter(isPublishablePost).forEach((post) => {
                const title = textOf(post.title, lang);
                const summary = textOf(post.summary, lang);
                const tags = tagTexts(post.tags, lang);
                if (!post.slug || !matchesQuery(query, [title, summary, ...tags])) {
                        return;
                }
                results.push({
                        type: languageText('search_type_post', 'Article'),
                        title,
                        summary,
                        href: `${siteRoot()}posts/${post.slug}.html`
                });
        });

        return results;
}

function renderResults(results) {
        const box = document.getElementById('search-results');
        if (!box) {
                return;
        }

        box.innerHTML = '';
        if (!results) {
                box.hidden = true;
                return;
        }

        box.hidden = false;
        if (!results.length) {
                const empty = document.createElement('p');
                empty.className = 'search__empty';
                empty.textContent = languageText('search_empty', 'No matching projects or articles.');
                box.appendChild(empty);
                return;
        }

        results.forEach((item) => {
                const link = document.createElement('a');
                link.className = 'search__result';
                link.href = item.href;

                const type = document.createElement('span');
                type.className = 'search__result-type';
                type.textContent = item.type;

                const title = document.createElement('span');
                title.className = 'search__result-title';
                title.textContent = item.title;

                const summary = document.createElement('span');
                summary.className = 'search__result-summary';
                summary.textContent = item.summary;

                link.appendChild(type);
                link.appendChild(title);
                link.appendChild(summary);
                box.appendChild(link);
        });
}

async function runSearch() {
        const input = document.querySelector('.search__input');
        if (!input) {
                return;
        }

        const query = input.value.trim();
        if (!query) {
                renderResults(null);
                return;
        }

        const data = window.articleData || await fetchArticleData();
        if (!data) {
                renderResults([]);
                return;
        }

        window.articleData = data;
        await hydratePosts(data);
        renderResults(collectResults(data, query));
}

function bindSearch() {
        const panel = document.getElementById('search');
        const form = document.querySelector('.search__form');
        const input = document.querySelector('.search__input');
        const openButton = document.getElementById('search-button');

        if (!panel || !form || !input) {
                return;
        }

        applySearchLanguage();

        form.addEventListener('submit', (event) => {
                event.preventDefault();
                runSearch();
        });

        input.addEventListener('input', () => {
                runSearch();
        });

        if (openButton) {
                openButton.addEventListener('click', () => {
                        input.focus();
                        if (input.value.trim()) {
                                runSearch();
                        }
                });
        }
}

bindSearch();

document.addEventListener('languageApplied', () => {
        applySearchLanguage();
        runSearch();
});

document.addEventListener('contentRerendered', () => {
        applySearchLanguage();
});
