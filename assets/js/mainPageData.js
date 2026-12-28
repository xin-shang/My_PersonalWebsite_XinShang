import { fetchArticleData, fetchTemplates } from './fetchData.js';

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
        return field[lang] || field.zh || field.en || '';
}

function tagText(tag, lang = currentLang()) {
        if (typeof tag === 'string') {
                return tag;
        }
        return textOf(tag, lang);
}

/**
 * 首页数量只取资源数组长度。不是数组时记 0，避免再显示手填数字。
*/
function countItems(list) {
        return Array.isArray(list) ? list.length : 0;
}

/**
 * 主页数据
*/
async function homeContent(data) {
        const lang = currentLang();
        const profile = data.profile || {};

        updateItem('home-title', textOf(profile.homeTitle, lang));
        updateItem('home-subtitle', textOf(profile.homeSubtitle, lang));
        updateItem('home-description', textOf(profile.summary, lang));
        updateItem('home-project-num', String(countItems(data.projects)));
        updateItem('home-article-num', String(countItems(data.posts)));

        const avatar = profile.avatar;
        if (avatar) {
                document.querySelectorAll('#imageBlob, #imageBorder').forEach((image) => {
                        image.setAttribute('href', avatar);
                });
        }
}

/**
 * 页脚姓名、版权和外链只读 profile。空链接不显示。
*/
function footerContent(data) {
        const lang = currentLang();
        const profile = data.profile || {};
        const links = profile.links || {};

        updateItem('footer-name', textOf(profile.name, lang));
        updateItem('footer-copyright', textOf(profile.copyright, lang));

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

function renderProfileContent(data) {
        homeContent(data);
        footerContent(data);
}

/**
 * 近期内容：从 posts 取最新 5 篇，等 JSON 加载完成后再渲染。
*/
async function recentContent(data) {
        const contentList = document.getElementById('home_content-list');
        if (!contentList) {
                return;
        }

        contentList.innerHTML = '';

        const posts = [...(data.posts || [])]
                .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
                .slice(0, 5);

        if (posts.length === 0) {
                await addShowNothing(contentList);
                return;
        }

        posts.forEach((post, index) => {
                contentList.appendChild(createRecentItem(post, index));
        });
}

/**
 * 介绍数据
*/
async function introduceContent(data) {
        const lang = currentLang();
        updateItem('introduce-description', textOf(data.profile && data.profile.introduce, lang));

        const experiences = data.experiences || [];
        const educationList = experiences.filter((item) => item.type === 'education');
        const jobList = experiences.filter((item) => item.type === 'work');

        for (const [index, item] of educationList.entries()) {
                await addTemplate('#education_box', 'education_content-list', '.education__item', 'education_item', index);

                const educationItem = document.getElementById('education_content-list')
                                                .querySelector(`#education_item-${index}`);

                updateItem_local(educationItem, '.university.e-name', textOf(item.org, lang));
                updateItem_local(educationItem, '.university.e-location', textOf(item.location, lang));
                updateItem_local(educationItem, '.university.major', textOf(item.title, lang));
                updateItem_local(educationItem, '.university__major-branch', textOf(item.detail, lang));
                updateItem_local(educationItem, '.e-date', `${item.start} - ${item.end}`);
        }

        for (const [index, item] of jobList.entries()) {
                await addTemplate('#job_box', 'job_content-list', '.job__item', 'job_item', index);

                const jobItem = document.getElementById('job_content-list')
                                                .querySelector(`#job_item-${index}`);

                updateItem_local(jobItem, '.company.e-name', textOf(item.org, lang));
                updateItem_local(jobItem, '.company.e-location', textOf(item.location, lang));
                updateItem_local(jobItem, '.position.major', textOf(item.title, lang));
                updateItem_local(jobItem, '.job__content', textOf(item.detail, lang));
                updateItem_local(jobItem, '.e-date', `${item.start} - ${item.end}`);
        }
}

/**
 * 技能数据
*/
async function skillsContent(data) {
        const lang = currentLang();
        const skillGroups = data.skillGroups || [];

        for (const [index, group] of skillGroups.entries()) {
                await addTemplate('#skills_box', 'skills_boxList', '.skills__item-box');

                const skillGroupItem = document.getElementById('skills_boxList')
                                                .querySelectorAll('.skills__item-box')[index];

                updateItem_local(skillGroupItem, '.skills__title-name', textOf(group.title, lang));

                const skillGroupSkillList = skillGroupItem.querySelector('.skills__detailList');

                for (const [itemIndex, item] of (group.items || []).entries()) {
                        await addTemplateListValue('#skill-detail-box', skillGroupSkillList, '.skills__detail-item');

                        const singleSkill = skillGroupSkillList.querySelectorAll('.skills__detail-item')[itemIndex];

                        updateItem_local(singleSkill, '.skills__name', textOf(item.name, lang));
                        updateItem_local(singleSkill, '.skills__level', item.level);
                }
        }
}

/**
 * 项目
*/
async function projectsContent(data) {
        const lang = currentLang();
        const promises = [];
        await addTemplate('#projects_box-filters', 'project_filters');

        (data.projects || []).forEach((item, index) => {
                const promise = addTemplate('#project_box', 'projects_card-list', '.project__card', 'project-card', index)
                .then(() => {
                        const projectItem = document.getElementById('projects_card-list')
                                                        .querySelector(`#project-card-${index}`);

                        projectItem.classList.add(item.category);

                        updateItem_local(projectItem, '.project__name', textOf(item.name, lang));
                        updateItem_local(projectItem, '.project__time', item.time);
                        updateItem_local(projectItem, '.project__detail', textOf(item.summary, lang));

                        const image = projectItem.querySelector('.project__img');
                        image.src = item.cover;
                        image.alt = textOf(item.alt, lang) || textOf(item.name, lang);

                        const tagList = projectItem.querySelector('.project__tag_list');
                        (item.tags || []).forEach((tag) => {
                                updateTagList('#', 'concent__tag_item', tagText(tag, lang), tagList);
                        });
                });

                promises.push(promise);
        });

        await Promise.all(promises);
}

/**
 * 博客数据
*/
async function blogContent(data) {
        const lang = currentLang();
        const posts = data.posts || [];

        for (const [index, item] of posts.entries()) {
                await addTemplate('#blog_box', 'blogs_list', '.blog__item', 'blog_item', index);

                const blogItem = document.getElementById('blogs_list')
                                                .querySelector(`#blog_item-${index}`);

                updateItem_local(blogItem, '.category__name', item.category);
                updateItem_local(blogItem, '.concent__date', item.date);
                updateItem_local(blogItem, '.concent__title', textOf(item.title, lang));

                const tagList = blogItem.querySelector('.concent__tag_list');
                (item.tags || []).forEach((tag) => {
                        updateTagList('#', 'concent__tag_item', tagText(tag, lang), tagList);
                });
        }
}

async function updateItem(elementId, content) {
        const element = document.getElementById(elementId);
        if (element) {
                element.textContent = content;
        }
}

async function updateItem_local(fatherId, elementId, content) {
        const element = fatherId.querySelector(elementId);
        if (element) {
                element.textContent = content;
        }
}

async function updateTagList(hrefName, tagClass, tagName, tagList) {
        var tagItem = document.createElement('a');
        tagItem.href = hrefName;
        tagItem.className = tagClass;
        tagItem.textContent = tagName;
        tagList.appendChild(tagItem);
}

async function getTemplate(templateId) {
        const html = await fetchTemplates();
        if (!html) {
                return null;
        }
        return html.querySelector(templateId);
}

function clearCloneIds(clone) {
        clone.querySelectorAll('[id]').forEach((element) => {
                element.removeAttribute('id');
        });
}

async function addTemplate(templateId, contentListId, itemClass, itemId, index) {
        const template = await getTemplate(templateId);
        const contentList = document.getElementById(contentListId);
        if (!template || !contentList) {
                return;
        }

        const clone = document.importNode(template.content, true);
        clearCloneIds(clone);
        const targetItem = itemClass ? clone.querySelector(itemClass) : null;
        if (targetItem && itemId != null && index != null) {
                targetItem.id = `${itemId}-${index}`;
        }

        contentList.appendChild(clone);
}

async function addTemplateListValue(templateId, contentList, itemClass, itemId, index) {
        const template = await getTemplate(templateId);
        if (!template || !contentList) {
                return;
        }

        const clone = document.importNode(template.content, true);
        clearCloneIds(clone);
        const targetItem = itemClass ? clone.querySelector(itemClass) : null;
        if (targetItem && itemId != null && index != null) {
                targetItem.id = `${itemId}-${index}`;
        }

        contentList.appendChild(clone);
}

async function addShowNothing(contentList) {
        const template = await getTemplate('#show_nothing');
        if (!template) {
                return;
        }

        const clone = template.content.cloneNode(true);
        const pElement = clone.querySelector('.home__recent_nothing');
        if (pElement) {
                pElement.classList.add('show_nothing');
        }
        contentList.appendChild(clone);
}

function createRecentItem(post, index) {
        const lang = currentLang();
        const blogItem = document.createElement('div');
        blogItem.className = 'blog__item';
        blogItem.id = `recent_item-${index}`;

        const categoryDate = document.createElement('div');
        categoryDate.className = 'category_date';

        const categoryLink = document.createElement('a');
        categoryLink.href = '#blogs';
        categoryLink.className = 'concent__category';

        const leftBracket = document.createElement('i');
        leftBracket.className = 'angle_bracket left_one ri-arrow-left-wide-line';

        const categoryName = document.createElement('p');
        categoryName.className = 'category__name';
        categoryName.textContent = post.category || '';

        const rightBracket = document.createElement('i');
        rightBracket.className = 'angle_bracket right_one ri-arrow-right-wide-line';

        categoryLink.appendChild(leftBracket);
        categoryLink.appendChild(categoryName);
        categoryLink.appendChild(rightBracket);

        const dateP = document.createElement('p');
        dateP.className = 'concent__date';
        dateP.textContent = post.date || '';

        categoryDate.appendChild(categoryLink);
        categoryDate.appendChild(dateP);

        const titleH3 = document.createElement('h3');
        titleH3.className = 'concent__title';
        titleH3.textContent = textOf(post.title, lang);

        const tagListDiv = document.createElement('div');
        tagListDiv.className = 'concent__tag_list';
        (post.tags || []).forEach((tag) => {
                const tagA = document.createElement('a');
                tagA.href = '#';
                tagA.className = 'concent__tag_item';
                tagA.textContent = tagText(tag, lang);
                tagListDiv.appendChild(tagA);
        });

        blogItem.appendChild(categoryDate);
        blogItem.appendChild(titleH3);
        blogItem.appendChild(tagListDiv);

        return blogItem;
}

function setUpLinkWork() {
        const linkWork = document.querySelectorAll('.project__item');

        function activeWork() {
                linkWork.forEach(l => l.classList.remove('active-project'));
                this.classList.add('active-project');
        }

        linkWork.forEach(l => l.addEventListener('click', activeWork));
}

function initializeMixitup() {
        mixitup('.projects__card-list', {
                selectors: {
                        target: '.project__card'
                },
                animation: {
                        duration: 300
                }
        });
}

Promise.all([fetchArticleData(), fetchTemplates()]).then(async ([data, templates]) => {
        if (!data || !templates) {
                return;
        }

        renderProfileContent(data);
        await recentContent(data);
        await introduceContent(data);
        await skillsContent(data);
        await projectsContent(data);
        await blogContent(data);

        window.isDataLoaded = true;
        window.articleData = data;
        document.dispatchEvent(new CustomEvent('dataLoaded'));

        new MutationObserver(() => {
                if (window.articleData) {
                        renderProfileContent(window.articleData);
                }
        }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

        initializeMixitup();
        setUpLinkWork();
});
