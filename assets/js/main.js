/**
 * 搜索、设置、菜单：开关、Esc、焦点留在浮层内，关闭后回到触发按钮
*/
const search = document.getElementById('search'),
        searchBtn = document.getElementById('search-button'),
        searchClose = document.getElementById('search-close');

const setting = document.getElementById('sitting'),
        settingBtn = document.getElementById('setting-button'),
        settingClose = document.getElementById('setting-close');

const navMenu = document.getElementById('nav-menu'),
        navMenuIcon = document.getElementById('nav-menu-icon'),
        navClose = document.getElementById('nav-close');

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

let lastOverlayTrigger = null;

function isNarrowScreen() {
        return window.matchMedia('(max-width: 1023px)').matches;
}

function setExpanded(button, expanded) {
        if (button) {
                button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        }
}

function getFocusableElements(container) {
        if (!container) {
                return [];
        }
        return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((element) => {
                return element.getClientRects().length > 0;
        });
}

function getOpenOverlay() {
        if (search && search.classList.contains('show-search')) {
                return { panel: search, trigger: searchBtn, close: closeSearch };
        }
        if (setting && setting.classList.contains('show-search')) {
                return { panel: setting, trigger: settingBtn, close: closeSetting };
        }
        if (navMenu && navMenu.classList.contains('show__menu') && isNarrowScreen()) {
                return { panel: navMenu, trigger: navMenuIcon, close: closeMenu };
        }
        return null;
}

function restoreTriggerFocus(trigger) {
        const target = trigger || lastOverlayTrigger;
        if (target && typeof target.focus === 'function') {
                target.focus();
        }
        lastOverlayTrigger = null;
}

function openSearch() {
        if (!search) {
                return;
        }
        closeSetting(false);
        closeMenu(false);
        lastOverlayTrigger = searchBtn;
        search.classList.add('show-search');
        setExpanded(searchBtn, true);
        const input = search.querySelector('.search__input');
        if (input) {
                input.focus();
        }
}

function closeSearch(restoreFocus) {
        if (!search || !search.classList.contains('show-search')) {
                return;
        }
        search.classList.remove('show-search');
        setExpanded(searchBtn, false);
        if (restoreFocus !== false) {
                restoreTriggerFocus(searchBtn);
        }
}

function openSetting() {
        if (!setting) {
                return;
        }
        closeSearch(false);
        closeMenu(false);
        lastOverlayTrigger = settingBtn;
        setting.classList.add('show-search');
        setExpanded(settingBtn, true);
        const first = getFocusableElements(setting)[0];
        if (first) {
                first.focus();
        }
}

function closeSetting(restoreFocus) {
        if (!setting || !setting.classList.contains('show-search')) {
                return;
        }
        setting.classList.remove('show-search');
        setExpanded(settingBtn, false);
        if (restoreFocus !== false) {
                restoreTriggerFocus(settingBtn);
        }
}

function openMenu() {
        if (!navMenu) {
                return;
        }
        closeSearch(false);
        closeSetting(false);
        lastOverlayTrigger = navMenuIcon;
        navMenu.classList.add('show__menu');
        setExpanded(navMenuIcon, true);
        const first = getFocusableElements(navMenu)[0];
        if (first) {
                first.focus();
        }
}

function closeMenu(restoreFocus) {
        if (!navMenu || !navMenu.classList.contains('show__menu')) {
                return;
        }
        navMenu.classList.remove('show__menu');
        setExpanded(navMenuIcon, false);
        if (restoreFocus !== false) {
                restoreTriggerFocus(navMenuIcon);
        }
}

if (searchBtn && search) {
        searchBtn.setAttribute('aria-expanded', 'false');
        searchBtn.addEventListener('click', openSearch);
}

if (searchClose && search) {
        searchClose.addEventListener('click', () => {
                closeSearch(true);
        });
}

if (settingBtn && setting) {
        settingBtn.setAttribute('aria-expanded', 'false');
        settingBtn.addEventListener('click', openSetting);
}

if (settingClose && setting) {
        settingClose.addEventListener('click', () => {
                closeSetting(true);
        });
}

if (navMenuIcon && navMenu) {
        navMenuIcon.setAttribute('aria-expanded', 'false');
        navMenuIcon.addEventListener('click', () => {
                if (navMenu.classList.contains('show__menu')) {
                        closeMenu(true);
                } else {
                        openMenu();
                }
        });
}

if (navClose && navMenu) {
        navClose.addEventListener('click', () => {
                closeMenu(true);
        });
}

document.addEventListener('keydown', (event) => {
        const overlay = getOpenOverlay();
        if (!overlay) {
                return;
        }

        if (event.key === 'Escape') {
                event.preventDefault();
                overlay.close(true);
                return;
        }

        if (event.key !== 'Tab') {
                return;
        }

        const focusable = getFocusableElements(overlay.panel);
        if (!focusable.length) {
                event.preventDefault();
                return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!overlay.panel.contains(document.activeElement)) {
                event.preventDefault();
                first.focus();
                return;
        }
        if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
        }
});

document.querySelectorAll('.nav__menu .nav__link').forEach((link) => {
        link.addEventListener('click', () => {
                if (isNarrowScreen()) {
                        closeMenu(false);
                }
        });
});
    

/**
 * 头部透明
*/ 
function blurHeader() {
        const header = document.getElementById('header');
        if (!header) {
                return;
        }
        window.scrollY >= 50    ? header.classList.add('blur-header') 
                                : header.classList.remove('blur-header');
}
window.addEventListener('scroll', blurHeader);


/**
 * 内容 - 技能 - 滑动框
 * 等技能卡片插入完成后再创建，避免在空列表上结束初始化。
*/
let swiperTestimonial;

function initializeSkillsSwiper() {
        const skillCards = document.querySelectorAll('#skills_boxList .skills__item-box');
        if (!skillCards.length) {
                return;
        }

        if (swiperTestimonial) {
                swiperTestimonial.destroy(true, true);
                swiperTestimonial = null;
        }

        swiperTestimonial = new Swiper(".skills__silderBox", {
                spaceBetween: 24,
                loop: true,
                grabCursor: true,

                pagination: {
                        el: ".swiper-pagination",
                        clickable: true,
                },

                breakpoints: {
                        136: {
                                slidesPerView: 1,
                                spaceBetween: 40,
                        },
                        562: {
                                slidesPerView: 2,
                                spaceBetween: 40,
                        },
                        1020: {
                                slidesPerView: 3,
                                spaceBetween: 40,
                        },
                }
        });
}

document.addEventListener('dataLoaded', initializeSkillsSwiper);
document.addEventListener('contentRerendered', initializeSkillsSwiper);

if (window.isDataLoaded) {
        initializeSkillsSwiper();
}


/**
 * 内容 - 邮件 - 发送消息
 * 2.0 继续使用 EmailJS，不自建发信接口。
*/
const contactFrom = document.getElementById('contact-form'),
        contactMessage = document.getElementById('contact-message'),
        contactButton = contactFrom ? contactFrom.querySelector('.contact__button') : null;

let contactSending = false;
let contactStatusKey = '';

function contactText(key, fallback) {
        return (window.languageData && window.languageData.main && window.languageData.main[key]) || fallback;
}

function showContactStatus(key) {
        contactStatusKey = key || '';
        if (!contactMessage) {
                return;
        }
        if (!contactStatusKey) {
                contactMessage.textContent = '';
                return;
        }
        const fallback = {
                contact_sending: 'Sending...',
                contact_success: 'Message sent.',
                contact_error: 'Message could not be sent. Please try again later.'
        };
        contactMessage.textContent = contactText(contactStatusKey, fallback[contactStatusKey] || '');
}

function setContactSending(sending) {
        contactSending = sending;
        if (contactButton) {
                contactButton.disabled = sending;
        }
}

const sendEmail = (e) => {
        e.preventDefault();     // 阻止事件的默认行为，阻止表单提交到URL

        if (!contactFrom || contactSending) {
                return;
        }

        if (!contactFrom.checkValidity()) {
                contactFrom.reportValidity();
                return;
        }

        setContactSending(true);
        showContactStatus('contact_sending');

        // 继续使用现有 EmailJS 服务，不新增自有发信后端
        emailjs.sendForm('service_rlixuu7', 'template_jt886hn', '#contact-form', 'V6FBN_0TTq3qaYc3F')
        .then(() => {
                contactFrom.reset();
                showContactStatus('contact_success');
        }, () => {
                showContactStatus('contact_error');
        })
        .finally(() => {
                setContactSending(false);
        });
}

if (contactFrom) {
        contactFrom.addEventListener('submit', sendEmail);
}

document.addEventListener('languageApplied', () => {
        if (contactStatusKey) {
                showContactStatus(contactStatusKey);
        }
});



/**
 * 其他隐藏菜单
 * 通过点击导航栏子项，隐藏菜单。通过点击菜单外部，隐藏菜单
*/ 
document.addEventListener('click', function(e) {
        // 检查点击事件的目标是否为菜单或菜单图标的一个子元素  // 并且菜单是显示的
        if (navMenu && navMenuIcon && !navMenu.contains(e.target) && !navMenuIcon.contains(e.target) && navMenu.classList.contains('show__menu')) {
                closeMenu(true);
        }
});



/**
 * 屏幕位置 & 菜单子项
 * 据现在的屏幕位置来确定菜单子项的高亮，点击菜单子项移动到屏幕相应位置
*/ 
document.addEventListener('DOMContentLoaded', function() {
        const sections = document.querySelectorAll('section[id]');
    
        // 平滑滚动到对应部分
        const scrollSmoothlyToSection = () => {
                const navLinks = document.querySelectorAll('.nav__menu a[href*="#"]'); // 获取所有导航链接
        
                navLinks.forEach(link => {
                        link.addEventListener('click', function(e) {
                                const href = this.getAttribute('href') || '';
                                const hashIndex = href.indexOf('#');
                                if (hashIndex === -1) {
                                        return;
                                }

                                const target = document.querySelector(href.slice(hashIndex));
                                if (!target) {
                                        return;
                                }

                                e.preventDefault(); // 阻止默认点击事件
                                window.scroll({
                                        top: target.offsetTop,
                                        behavior: "smooth"
                                });
                        });
                });
        };
    
        // 滚动时动态更改链接激活状态
        const scrollActive = () => {
                const scrollY = document.documentElement.scrollTop || document.documentElement.scrollTop;
        
                sections.forEach(current => {
                        const sectionHeight = current.offsetHeight,
                        sectionTop = current.offsetTop - 50, // 根据实际情况调整，考虑导航栏高度
                        sectionId = current.getAttribute('id');
        
                        const navLink = document.querySelector('.nav__menu a[href*="' + sectionId + '"]');
                        if (!navLink) {
                                return;
                        }

                        if(scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                                navLink.classList.add('active-link');
                        } else {
                                navLink.classList.remove('active-link');
                        }
                });
        };
    
        // 初始化函数
        scrollSmoothlyToSection();
        window.addEventListener('scroll', scrollActive);
});


/**
 * 显示一键向上
*/
function scrollUp() {
        const scrollUp = document.getElementById('scroll-up');
        if (!scrollUp) {
                return;
        }
        window.scrollY >= 350   ? scrollUp.classList.add('show__scroll') 
                                : scrollUp.classList.remove('show__scroll');
}
window.addEventListener('scroll', scrollUp);


/**
 * 
*/
const scrollToTopButton = document.getElementById('scroll-up');
if (scrollToTopButton) {
        scrollToTopButton.addEventListener('click', function(e) {
                e.preventDefault();             // 阻止链接默认行为 (不进行跳转)

                window.scrollTo({
                        top: 0,                 // 目标位置（页面顶部）
                        behavior: 'smooth'      // 指定滚动行为为“平滑滚动”
                });
        });
}





// 近期列表改由 mainPageData.js 在 JSON 加载完成后渲染，不再读写 sessionStorage，也不再逐像素自动滚动。
