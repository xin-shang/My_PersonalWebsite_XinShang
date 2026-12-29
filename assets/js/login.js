import { fetchArticleData } from './fetchData.js';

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

function updateLoginShareMeta() {
        const lang = currentLang();
        const title = window.languageData?.main?.section_title_login_page
                || (lang === 'zh' ? '登录' : 'Login');
        const description = window.languageData?.main?.login_notice
                || 'Admin features are not open yet. This page does not check accounts or connect to a backend.';

        document.title = `${title} | Xin Shang`;

        let meta = document.querySelector('meta[name="description"]');
        if (!meta) {
                meta = document.createElement('meta');
                meta.setAttribute('name', 'description');
                document.head.appendChild(meta);
        }
        meta.setAttribute('content', description);
}

function showClosedMessage() {
        const message = document.getElementById('login-message');
        const password = document.getElementById('login-password');
        if (message) {
                message.textContent = window.languageData?.main?.login_closed
                        || 'Admin features are not open yet.';
        }
        if (password) {
                password.value = '';
        }
}

function bindLoginForm() {
        const form = document.getElementById('login-form');
        if (!form) {
                return;
        }

        form.addEventListener('submit', (event) => {
                event.preventDefault();
                if (!form.checkValidity()) {
                        form.reportValidity();
                        return;
                }
                showClosedMessage();
        });
}

async function renderPage() {
        const data = window.articleData || await fetchArticleData();
        if (data) {
                window.articleData = data;
                fillFooter(data);
        }
        updateLoginShareMeta();
}

bindLoginForm();
renderPage();

document.addEventListener('languageApplied', () => {
        const message = document.getElementById('login-message');
        if (message && message.textContent.trim()) {
                showClosedMessage();
        }
        renderPage();
});
