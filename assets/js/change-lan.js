import { fetchArticleData, fetchLanguageData } from './fetchData.js';

const LANG_STORAGE_KEY = 'lang';

function normalizeLang(lang) {
        return lang === 'zh' ? 'zh' : 'en';
}

function readSavedLang() {
        try {
                return normalizeLang(localStorage.getItem(LANG_STORAGE_KEY) || document.documentElement.lang || 'en');
        } catch (error) {
                return 'en';
        }
}

function persistLang(lang) {
        try {
                localStorage.setItem(LANG_STORAGE_KEY, lang);
        } catch (error) {}
}

function textOf(field, lang) {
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

function setLanguageButtons(lang) {
        const langE = document.getElementById('english_btn');
        const langZ = document.getElementById('chinese_btn');
        if (!langE || !langZ) {
                return;
        }

        const englishActive = lang !== 'zh';
        langE.classList.toggle('active-select', englishActive);
        langZ.classList.toggle('active-select', !englishActive);
        langE.disabled = englishActive;
        langZ.disabled = !englishActive;
}

function updateLanguageFiles(data) {
        const lang = document.documentElement.lang === 'zh' ? 'zh' : 'en';
        const profile = data.profile || {};

        fetchLanguageData(lang).then(languageData => {
                if (!languageData) {
                        return;
                }

                languageData.header.user_name = textOf(profile.name, lang);
                languageData.header.user_role = textOf(profile.role, lang);
                languageData.main.home_title = textOf(profile.homeTitle, lang);
                languageData.main.home_subtitle = textOf(profile.homeSubtitle, lang);
                languageData.main.home_description = textOf(profile.summary, lang);
                languageData.main.introduce_description = textOf(profile.introduce, lang);
                window.languageData = languageData;
                mappingPage(languageData);
                updateHomeShareMeta(data, lang);
                document.dispatchEvent(new CustomEvent('languageApplied'));
        });
}

function switchLanguage(lang) {
        const nextLang = normalizeLang(lang);
        document.documentElement.lang = nextLang;
        persistLang(nextLang);
        setLanguageButtons(nextLang);

        fetchArticleData().then(articleData => {
                if (articleData) {
                        updateLanguageFiles(articleData);
                }
        });
}

function updateHomeShareMeta(data, lang) {
        if (!document.getElementById('home')) {
                return;
        }

        const profile = (data && data.profile) || {};
        const name = textOf(profile.name, lang);
        const summary = textOf(profile.summary, lang);
        const siteLabel = lang === 'zh' ? '个人网站' : 'Personal Website';

        if (name) {
                document.title = `${name} | ${siteLabel}`;
        }

        let description = document.querySelector('meta[name="description"]');
        if (!description) {
                description = document.createElement('meta');
                description.setAttribute('name', 'description');
                document.head.appendChild(description);
        }
        description.setAttribute('content', summary || name || '');
}

function mappingPage(languageData) {
        document.querySelectorAll('[data-key]').forEach(el => {
                const section = el.dataset.section;
                const key = el.getAttribute('data-key');
                if (languageData[section] && languageData[section][key] != null) {
                        el.textContent = languageData[section][key];
                }
        });

        document.querySelectorAll('[data-aria-key]').forEach(el => {
                const section = el.dataset.section;
                const key = el.getAttribute('data-aria-key');
                if (languageData[section] && languageData[section][key] != null) {
                        el.setAttribute('aria-label', languageData[section][key]);
                }
        });

        document.querySelectorAll('[data-placeholder-key]').forEach(el => {
                const section = el.dataset.section;
                const key = el.getAttribute('data-placeholder-key');
                if (languageData[section] && languageData[section][key] != null) {
                        el.setAttribute('placeholder', languageData[section][key]);
                }
        });
}

document.addEventListener('contentRerendered', () => {
        if (window.languageData) {
                mappingPage(window.languageData);
        }
});

document.addEventListener('DOMContentLoaded', () => {
        switchLanguage(readSavedLang());

        const langE = document.getElementById('english_btn');
        const langZ = document.getElementById('chinese_btn');

        if (langE) {
                langE.addEventListener('click', () => {
                        switchLanguage('en');
                });
        }

        if (langZ) {
                langZ.addEventListener('click', () => {
                        switchLanguage('zh');
                });
        }
});
