/* 默认主题只在这里改。可选值：'dark' 或 'light'。当前按本次要求使用暗色。 */
window.DEFAULT_THEME = 'dark';

(function applyThemeBeforePaint() {
        var allowed = { dark: true, light: true };
        var theme = allowed[window.DEFAULT_THEME] ? window.DEFAULT_THEME : 'dark';

        try {
                var saved = localStorage.getItem('theme');
                if (allowed[saved]) {
                        theme = saved;
                }
        } catch (error) {}

        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.colorScheme = theme;
})();
