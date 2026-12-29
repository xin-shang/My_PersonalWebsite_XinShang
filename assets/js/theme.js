const THEME_STORAGE_KEY = 'theme';

function normalizeTheme(theme) {
        return theme === 'light' ? 'light' : 'dark';
}

function readDefaultTheme() {
        return normalizeTheme(window.DEFAULT_THEME);
}

function readSavedTheme() {
        try {
                var saved = localStorage.getItem(THEME_STORAGE_KEY);
                if (saved === 'light' || saved === 'dark') {
                        return saved;
                }
        } catch (error) {}
        return readDefaultTheme();
}

function persistTheme(theme) {
        try {
                localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch (error) {}
}

function setThemeButtons(theme) {
        var nightBtn = document.getElementById('night_btn');
        var lightBtn = document.getElementById('light_btn');
        if (!nightBtn || !lightBtn) {
                return;
        }

        var darkActive = theme !== 'light';
        nightBtn.classList.toggle('active-select', darkActive);
        lightBtn.classList.toggle('active-select', !darkActive);
        nightBtn.disabled = darkActive;
        lightBtn.disabled = !darkActive;
}

function applyTheme(theme, persist) {
        var next = normalizeTheme(theme);
        document.documentElement.setAttribute('data-theme', next);
        document.documentElement.style.colorScheme = next;
        if (persist) {
                persistTheme(next);
        }
        setThemeButtons(next);
}

document.addEventListener('DOMContentLoaded', function () {
        applyTheme(readSavedTheme(), false);

        var nightBtn = document.getElementById('night_btn');
        var lightBtn = document.getElementById('light_btn');

        if (nightBtn) {
                nightBtn.addEventListener('click', function () {
                        applyTheme('dark', true);
                });
        }

        if (lightBtn) {
                lightBtn.addEventListener('click', function () {
                        applyTheme('light', true);
                });
        }
});
