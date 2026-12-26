import { fetchArticleData } from './fetchData.js';

function textOf(field, lang) {
        if (field == null) {
                return '';
        }
        if (typeof field === 'string') {
                return field;
        }
        return field[lang] || field.zh || field.en || '';
}

function updateLanguageFiles(data) {
        const lang = document.documentElement.lang === 'zh' ? 'zh' : 'en';
        const profile = data.profile || {};

        fetch(`assets/language/${lang}.json`)
                .then(response => response.json())
                .then(languageData => {
                        languageData.header.user_name = textOf(profile.name, lang);
                        languageData.header.user_role = textOf(profile.role, lang);
                        languageData.main.home_title = textOf(profile.homeTitle, lang);
                        languageData.main.home_subtitle = textOf(profile.homeSubtitle, lang);
                        languageData.main.home_description = textOf(profile.summary, lang);
                        languageData.main.introduce_description = textOf(profile.introduce, lang);
                        mappingPage(languageData);
                });
}

function switchLanguage(lang) {
        document.documentElement.lang = lang;

        fetchArticleData().then(articleData => {
                if (articleData) {
                        updateLanguageFiles(articleData);
                }
        });
}

function mappingPage(languageData) {
        const currentMonthIndex = new Date().getMonth();
        const monthSpan = document.querySelector('.home__recent-month');

        if (monthSpan) {
                monthSpan.textContent = languageData.months[currentMonthIndex];
        }

        document.querySelectorAll('[data-key]').forEach(el => {
                const section = el.dataset.section;
                const key = el.getAttribute('data-key');
                el.textContent = languageData[section][key];
        });
}

document.addEventListener('DOMContentLoaded', () => {
        switchLanguage('en');
        const langE = document.getElementById('english_btn');
        const langZ = document.getElementById('chinese_btn');

        langE.classList.add('active-select');
        document.getElementById('english_btn').disabled = true;

        if (langE) {
                langE.addEventListener('click', () => {
                        switchLanguage('en');
                        langE.classList.add('active-select');
                        langZ.classList.remove('active-select');
                        document.getElementById('english_btn').disabled = true;
                        document.getElementById('chinese_btn').disabled = false;
                });
        }

        if (langZ) {
                langZ.addEventListener('click', () => {
                        switchLanguage('zh');
                        langZ.classList.add('active-select');
                        langE.classList.remove('active-select');
                        document.getElementById('chinese_btn').disabled = true;
                        document.getElementById('english_btn').disabled = false;
                });
        }
});
