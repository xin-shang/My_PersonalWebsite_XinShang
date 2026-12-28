/**
 * 所有 JSON 与模板的请求。内容 JSON、templates.html 都只请求并解析一次。
*/

let articleDataPromise;
let templatesPromise;
const languageDataPromises = {};

export function fetchArticleData() {
        if (!articleDataPromise) {
                articleDataPromise = fetch('data/article.json')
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
                languageDataPromises[language] = fetch(`assets/language/${language}.json`)
                        .then(response => response.json())
                        .catch(error => {
                                languageDataPromises[language] = undefined;
                                console.error('Error:', error);
                        });
        }

        return languageDataPromises[language];
}

export function fetchTemplates() {
        if (!templatesPromise) {
                templatesPromise = fetch('templates.html')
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
