/**
 * 搜索
*/ 
const search = document.getElementById('search'),
        searchBtn = document.getElementById('search-button'),
        searchClose = document.getElementById('search-close');

if (searchBtn && search) {
        searchBtn.addEventListener('click', () => {
                search.classList.add('show-search');
        });
}

if (searchClose && search) {
        searchClose.addEventListener('click', () => {
                search.classList.remove('show-search');
        });
}


/**
 * 设置
*/ 
const setting = document.getElementById('sitting'),
        settingBtn = document.getElementById('setting-button'),
        settingClose = document.getElementById('setting-close');

if (settingBtn && setting) {
        settingBtn.addEventListener('click', () => {
                setting.classList.add('show-search');
        });
}

if (settingClose && setting) {
        settingClose.addEventListener('click', () => {
                setting.classList.remove('show-search');
        });
}


/**
 * 菜单
*/ 
const navMenu = document.getElementById('nav-menu'),
        navMenuIcon = document.getElementById('nav-menu-icon'),
        navClose = document.getElementById('nav-close')

// 显示菜单 验证是否存在常量
if(navMenuIcon) {
        navMenuIcon.addEventListener('click', () => {
                navMenu.classList.add('show__menu')
        })
}

// 隐藏菜单
if(navClose) {
        navClose.addEventListener('click', () => {
                navMenu.classList.remove('show__menu')
        })
}
    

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
*/
const contactFrom = document.getElementById('contact-form'),
        contactMessage = document.getElementById('contact-message');

const sendEmail = (e) => {
        e.preventDefault();     // 阻止事件的默认行为，阻止表单提交到URL

        // serviceID - templateID - #form - publicKey
        emailjs.sendForm('service_rlixuu7', 'template_jt886hn', '#contact-form', 'V6FBN_0TTq3qaYc3F')
        .then(() => {
                contactMessage.textContent = 'Message sent successfully';               // 显示已发送消息
        }, () => {
                contactMessage.textContent = 'Message not sent (service error)';        // 显示未发送消息
        })
}

if (contactFrom) {
        contactFrom.addEventListener('submit', sendEmail);
}



/**
 * 其他隐藏菜单
 * 通过点击导航栏子项，隐藏菜单。通过点击菜单外部，隐藏菜单
*/ 
document.addEventListener('click', function(e) {
        // 检查点击事件的目标是否为菜单或菜单图标的一个子元素  // 并且菜单是显示的
        if (navMenu && navMenuIcon && !navMenu.contains(e.target) && !navMenuIcon.contains(e.target) && navMenu.classList.contains('show__menu')) {
                navMenu.classList.remove('show__menu');         // 如果不是，移除show__menu类，以隐藏菜单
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
