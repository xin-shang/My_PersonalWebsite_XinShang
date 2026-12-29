/**
 * 所有 JSON 与模板的请求。内容 JSON、templates.html 都只请求并解析一次。
 * 详情页在 projects/ 下，资源路径要回到站点根目录。
*/

let articleDataPromise;
let templatesPromise;
const languageDataPromises = {};

export function siteRoot() {
        return /\/(projects|posts)\/[^/]+$/.test(window.location.pathname) ? '../' : '';
}

export function assetUrl(path) {
        if (!path) {
                return '';
        }
        if (/^(https?:)?\/\//.test(path) || path.startsWith('../')) {
                return path;
        }
        return `${siteRoot()}${path}`;
}

export function fetchArticleData() {
        if (!articleDataPromise) {
                articleDataPromise = fetch(`${siteRoot()}data/article.json`)
                        .then(response => response.json())
                        .catch(error => {
                                articleDataPromise = undefined;
                                console.error('Error:', error);
                        });
        }

        return articleDataPromise;
}

export function fetchLanguageData(lang) {
        const language = lang === 'zh' ? 'zh' : 'en';

        if (!languageDataPromises[language]) {
                languageDataPromises[language] = fetch(`${siteRoot()}assets/language/${language}.json`)
                        .then(response => response.json())
                        .catch(error => {
                                languageDataPromises[language] = undefined;
                                console.error('Error:', error);
                        });
        }

        return languageDataPromises[language];
}

export function fetchMarkdown(path) {
        if (!path) {
                return Promise.resolve('');
        }

        return fetch(assetUrl(path))
                .then((response) => {
                        if (!response.ok) {
                                return '';
                        }
                        return response.text();
                })
                .catch((error) => {
                        console.error('Error:', error);
                        return '';
                });
}

export function fetchTemplates() {
        if (!templatesPromise) {
                templatesPromise = fetch(`${siteRoot()}templates.html`)
                        .then(response => {
                                if (!response.ok) {
                                        throw new Error(`templates.html ${response.status}`);
                                }
                                return response.text();
                        })
                        .then(text => new DOMParser().parseFromString(text, 'text/html'))
                        .catch(error => {
                                templatesPromise = undefined;
                                console.error('Error:', error);
                        });
        }

        return templatesPromise;
}
