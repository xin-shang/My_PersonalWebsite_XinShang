import { fetchArticleData, fetchTemplates, fetchLanguageData, fetchMarkdown, assetUrl } from './fetchData.js';
import { parseMarkdownDocument } from './markdown.js';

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

function tagText(tag, lang = currentLang()) {
        if (typeof tag === 'string') {
                return tag;
        }
        return textOf(tag, lang);
}

function uniqueTagTexts(tags, lang = currentLang()) {
        const seen = new Set();
        const result = [];

        (tags || []).forEach((tag) => {
                const text = tagText(tag, lang).trim();
                if (!text || seen.has(text)) {
                        return;
                }
                seen.add(text);
                result.push(text);
        });

        return result;
}

function skillLevelText(level) {
        const key = `skill_level_${level}`;
        return window.languageData?.main?.[key] || level;
}

function isPlaceholderTitle(title) {
        return String(title || '').includes('标题要全显示');
}

function postArticlePath(post, lang = currentLang()) {
        return textOf(post.article, lang);
}

function postHasBody(post) {
        return Boolean(
                (post._zhDoc && post._zhDoc.body) ||
                (post._enDoc && post._enDoc.body) ||
                textOf(post.body, 'zh') ||
                textOf(post.body, 'en')
        );
}

function isPublishablePost(post) {
        const titleZh = textOf(post.title, 'zh');
        const titleEn = textOf(post.title, 'en');
        if (!titleZh && !titleEn) {
                return false;
        }
        if (isPlaceholderTitle(titleZh) || isPlaceholderTitle(titleEn)) {
                return false;
        }
        return postHasBody(post);
}

function publishedPosts(data) {
        return (data.posts || []).filter(isPublishablePost);
}

function postYear(post) {
        return String(post.date || '').slice(0, 4);
}

function categoryLabel(category) {
        const key = `post_category_${category}`;
        return window.languageData?.main?.[key] || category || '';
}

function postDetailUrl(post) {
        return post.slug ? `posts/${post.slug}.html` : '';
}

async function hydratePosts(data) {
        const posts = data.posts || [];
        await Promise.all(posts.map(async (post) => {
                const [zhSource, enSource] = await Promise.all([
                        fetchMarkdown(postArticlePath(post, 'zh')),
                        fetchMarkdown(postArticlePath(post, 'en'))
                ]);
                post._zhDoc = parseMarkdownDocument(zhSource);
                post._enDoc = parseMarkdownDocument(enSource);
        }));
}

function clearList(elementId) {
        const list = document.getElementById(elementId);
        if (list) {
                list.innerHTML = '';
        }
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
        updateItem('home-article-num', String(countItems(publishedPosts(data))));

        const avatar = profile.avatar;
        const avatarAlt = textOf(profile.name, lang) || 'Xin Shang';
        if (avatar) {
                document.querySelectorAll('#imageBlob, #imageBorder').forEach((image) => {
                        image.setAttribute('href', avatar);
                        image.setAttribute('aria-label', avatarAlt);
                        const svg = image.closest('svg');
                        if (svg) {
                                svg.setAttribute('aria-label', avatarAlt);
                        }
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

        const posts = [...publishedPosts(data)]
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
function renderCvButton(profile) {
        const parent = document.querySelector('.introduce__me');
        const existing = document.getElementById('introduce-download');
        const path = textOf(profile && profile.cv, currentLang()).trim();

        if (!parent || !path) {
                existing?.remove();
                return;
        }

        const button = existing || document.createElement('a');
        button.id = 'introduce-download';
        button.className = 'button download__but';
        button.href = assetUrl(path);
        button.target = '_blank';
        button.rel = 'noopener noreferrer';
        button.dataset.key = 'introduce_download';
        button.dataset.section = 'main';
        button.textContent = window.languageData?.main?.introduce_download || 'Download CV';

        if (!existing) {
                const description = document.getElementById('introduce-description');
                if (description) {
                        description.insertAdjacentElement('afterend', button);
                } else {
                        parent.appendChild(button);
                }
        }
}

async function introduceContent(data) {
        const lang = currentLang();
        updateItem('introduce-description', textOf(data.profile && data.profile.introduce, lang));
        renderCvButton(data.profile);

        clearList('education_content-list');
        clearList('job_content-list');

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
        clearList('skills_boxList');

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
                        updateItem_local(singleSkill, '.skills__level', skillLevelText(item.level));
                }
        }
}

/**
 * 项目
*/
async function projectsContent(data) {
        const lang = currentLang();
        const promises = [];
        clearList('project_filters');
        clearList('projects_card-list');
        await addTemplate('#projects_box-filters', 'project_filters');

        (data.projects || []).forEach((item, index) => {
                const promise = addTemplate('#project_box', 'projects_card-list', '.project__card', 'project-card', index)
                .then(() => {
                        const projectItem = document.getElementById('projects_card-list')
                                                        .querySelector(`#project-card-${index}`);

                        const category = item.category || 'other';
                        projectItem.classList.add(category);
                        projectItem.dataset.category = category;

                        const detailLink = projectItem.querySelector('.project__click');
                        if (detailLink && item.slug) {
                                detailLink.href = `projects/${item.slug}.html`;
                        }

                        updateItem_local(projectItem, '.project__name', textOf(item.name, lang));
                        updateItem_local(projectItem, '.project__time', item.time);
                        updateItem_local(projectItem, '.project__detail', textOf(item.summary, lang));

                        const image = projectItem.querySelector('.project__img');
                        image.src = assetUrl(item.cover);
                        image.alt = textOf(item.alt, lang) || textOf(item.name, lang);

                        const tagList = projectItem.querySelector('.project__tag_list');
                        uniqueTagTexts(item.tags, lang).forEach((tag) => {
                                updateTagList('#', 'concent__tag_item', tag, tagList);
                        });

                        const externalLink = projectItem.querySelector('.project__external');
                        if (externalLink) {
                                if (item.url) {
                                        externalLink.hidden = false;
                                        externalLink.href = item.url;
                                        externalLink.target = '_blank';
                                        externalLink.rel = 'noopener noreferrer';
                                } else {
                                        externalLink.hidden = true;
                                        externalLink.removeAttribute('href');
                                }
                        }
                });

                promises.push(promise);
        });

        await Promise.all(promises);
}

function createFilterButton(label, filter, current) {
        const button = document.createElement('span');
        button.className = 'project__item';
        button.dataset.filter = filter;
        button.textContent = label;
        if (current) {
                button.classList.add('active-project');
        }
        button.setAttribute('aria-current', current ? 'true' : 'false');
        return button;
}

function renderBlogFilters(posts) {
        const categoryBox = document.getElementById('blogs_filters');
        const yearBox = document.getElementById('blogs_year_filters');
        if (!categoryBox || !yearBox) {
                return;
        }

        categoryBox.innerHTML = '';
        yearBox.innerHTML = '';

        if (!posts.length) {
                return;
        }

        const allLabel = window.languageData?.main?.post_category_all || 'All';
        const allYearsLabel = window.languageData?.main?.post_year_all || 'All years';
        categoryBox.appendChild(createFilterButton(allLabel, 'all', true));
        yearBox.appendChild(createFilterButton(allYearsLabel, 'all', true));

        [...new Set(posts.map((post) => post.category).filter(Boolean))]
                .sort()
                .forEach((category) => {
                        categoryBox.appendChild(createFilterButton(categoryLabel(category), `.cat-${category}`, false));
                });

        [...new Set(posts.map(postYear).filter(Boolean))]
                .sort((a, b) => b.localeCompare(a))
                .forEach((year) => {
                        yearBox.appendChild(createFilterButton(year, `.year-${year}`, false));
                });
}

/**
 * 博客数据
*/
async function blogContent(data) {
        const lang = currentLang();
        const posts = [...publishedPosts(data)]
                .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
        clearList('blogs_list');
        // 日志筛选暂时关闭。后续需求：分类和年份可同时生效，选中状态清楚，窄屏也能看完选项。
        // renderBlogFilters(posts);

        if (!posts.length) {
                const empty = document.createElement('p');
                empty.className = 'blogs__empty';
                empty.textContent = window.languageData?.main?.blogs_empty || '';
                document.getElementById('blogs_list')?.appendChild(empty);
                return;
        }

        for (const [index, item] of posts.entries()) {
                await addTemplate('#blog_box', 'blogs_list', '.blog__item', 'blog_item', index);

                const blogItem = document.getElementById('blogs_list')
                                                .querySelector(`#blog_item-${index}`);

                const category = item.category || 'other';
                const year = postYear(item);
                blogItem.classList.add(`cat-${category}`);
                if (year) {
                        blogItem.classList.add(`year-${year}`);
                }
                blogItem.dataset.category = category;
                blogItem.dataset.year = year;

                const detailUrl = postDetailUrl(item);
                const titleLink = blogItem.querySelector('.concent__title-link');
                const readLink = blogItem.querySelector('.concent__detail');
                if (titleLink && detailUrl) {
                        titleLink.href = detailUrl;
                        titleLink.textContent = textOf(item.title, lang);
                }
                if (readLink && detailUrl) {
                        readLink.href = detailUrl;
                }

                const categoryLink = blogItem.querySelector('.concent__category');
                if (categoryLink) {
                        categoryLink.href = '#blogs';
                }

                updateItem_local(blogItem, '.category__name', categoryLabel(category));
                updateItem_local(blogItem, '.concent__date', item.date);

                const tagList = blogItem.querySelector('.concent__tag_list');
                uniqueTagTexts(item.tags, lang).forEach((tag) => {
                        updateTagList('#', 'concent__tag_item', tag, tagList);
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
        var tagItem = document.createElement('span');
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
        categoryName.textContent = categoryLabel(post.category);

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
        const titleLink = document.createElement('a');
        titleLink.className = 'concent__title-link';
        titleLink.href = postDetailUrl(post) || '#blogs';
        titleLink.textContent = textOf(post.title, lang);
        titleH3.appendChild(titleLink);

        const tagListDiv = document.createElement('div');
        tagListDiv.className = 'concent__tag_list';
        uniqueTagTexts(post.tags, lang).forEach((tag) => {
                const tagA = document.createElement('span');
                tagA.className = 'concent__tag_item';
                tagA.textContent = tag;
                tagListDiv.appendChild(tagA);
        });

        blogItem.appendChild(categoryDate);
        blogItem.appendChild(titleH3);
        blogItem.appendChild(tagListDiv);

        return blogItem;
}

function setUpLinkWork(selector = '#project_filters .project__item') {
        const linkWork = document.querySelectorAll(selector);

        function markCurrent(current) {
                linkWork.forEach((item) => {
                        const isCurrent = item === current;
                        item.classList.toggle('active-project', isCurrent);
                        item.setAttribute('aria-current', isCurrent ? 'true' : 'false');
                });
        }

        linkWork.forEach((item) => {
                item.setAttribute('aria-current', item.classList.contains('active-project') ? 'true' : 'false');
                item.addEventListener('click', function () {
                        markCurrent(this);
                });
        });
}

function resetFilterGroup(selector) {
        document.querySelectorAll(selector).forEach((item, index) => {
                const isAll = index === 0;
                item.classList.toggle('active-project', isAll);
                item.setAttribute('aria-current', isAll ? 'true' : 'false');
        });
}

let projectMixer;
let blogMixer;

function initializeMixitup() {
        if (projectMixer) {
                projectMixer.destroy();
                projectMixer = null;
        }

        projectMixer = mixitup('.projects__card-list', {
                selectors: {
                        target: '.project__card'
                },
                load: {
                        filter: 'all'
                },
                animation: {
                        duration: 300
                }
        });
}

function initializeBlogMixitup() {
        if (blogMixer) {
                blogMixer.destroy();
                blogMixer = null;
        }

        if (!document.querySelector('.blogs__list .blog__item')) {
                return;
        }

        blogMixer = mixitup('.blogs__list', {
                selectors: {
                        target: '.blog__item'
                },
                load: {
                        filter: 'all'
                },
                animation: {
                        duration: 300
                }
        });
}

function bindBlogFilters() {
        document.querySelectorAll('#blogs_filters .project__item').forEach((item) => {
                item.addEventListener('click', () => {
                        resetFilterGroup('#blogs_year_filters .project__item');
                        if (blogMixer) {
                                blogMixer.filter(item.dataset.filter || 'all');
                        }
                });
        });

        document.querySelectorAll('#blogs_year_filters .project__item').forEach((item) => {
                item.addEventListener('click', () => {
                        resetFilterGroup('#blogs_filters .project__item');
                        if (blogMixer) {
                                blogMixer.filter(item.dataset.filter || 'all');
                        }
                });
        });
}

function timelineTypeText(kind) {
        const key = `timeline_${kind}`;
        return window.languageData?.main?.[key] || kind;
}

function timelineDateValue(value) {
        const text = String(value || '').trim();
        if (!text) {
                return '';
        }
        return text.length === 7 ? `${text}-01` : text;
}

function collectTimelineEvents(data) {
        const lang = currentLang();
        const events = [];

        (data.experiences || []).forEach((item) => {
                const title = textOf(item.org, lang) || textOf(item.title, lang);
                if (!title) {
                        return;
                }

                if (item.type === 'education' || item.type === 'work') {
                        const prefix = item.type === 'education' ? 'education' : 'work';
                        if (item.start) {
                                events.push({
                                        side: 'left',
                                        kind: `${prefix}_start`,
                                        date: item.start,
                                        title
                                });
                        }
                        if (item.end) {
                                events.push({
                                        side: 'left',
                                        kind: `${prefix}_end`,
                                        date: item.end,
                                        title
                                });
                        }
                }
        });

        (data.projects || []).forEach((project) => {
                const title = textOf(project.name, lang);
                if (!title || !project.time) {
                        return;
                }
                events.push({
                        side: 'right',
                        kind: 'project',
                        date: project.time,
                        title
                });
        });

        return events.sort((left, right) => timelineDateValue(right.date).localeCompare(timelineDateValue(left.date)));
}

function timelineContent(data) {
        const list = document.getElementById('timeline_list');
        if (!list) {
                return;
        }

        list.innerHTML = '';
        const events = collectTimelineEvents(data);

        if (!events.length) {
                const empty = document.createElement('p');
                empty.className = 'timeline__empty';
                empty.textContent = window.languageData?.main?.timeline_empty || '';
                list.appendChild(empty);
                return;
        }

        events.forEach((event) => {
                const item = document.createElement('article');
                item.className = `timeline__item timeline__item--${event.side}`;

                const card = document.createElement('div');
                card.className = 'timeline__card';

                const meta = document.createElement('div');
                meta.className = 'timeline__meta';

                const date = document.createElement('span');
                date.className = 'timeline__date';
                date.textContent = event.date;

                const type = document.createElement('span');
                type.className = 'timeline__type';
                type.textContent = timelineTypeText(event.kind);

                const title = document.createElement('h2');
                title.className = 'timeline__title';
                title.textContent = event.title;

                const dot = document.createElement('span');
                dot.className = 'timeline__dot';
                dot.setAttribute('aria-hidden', 'true');

                meta.appendChild(date);
                meta.appendChild(type);
                card.appendChild(meta);
                card.appendChild(title);
                item.appendChild(card);
                item.appendChild(dot);
                list.appendChild(item);
        });
}

async function renderLists(data) {
        await hydratePosts(data);
        renderProfileContent(data);
        await recentContent(data);
        await introduceContent(data);
        await skillsContent(data);
        await projectsContent(data);
        await blogContent(data);
        timelineContent(data);
        initializeMixitup();
        // 日志筛选暂时关闭。后续需求：分类和年份可同时生效，选中状态清楚，窄屏也能看完选项。
        // initializeBlogMixitup();
        setUpLinkWork();
        // setUpLinkWork('#blogs_filters .project__item');
        // setUpLinkWork('#blogs_year_filters .project__item');
        // bindBlogFilters();
}

Promise.all([fetchArticleData(), fetchTemplates(), fetchLanguageData(currentLang())]).then(async ([data, templates, languageData]) => {
        if (!data || !templates) {
                return;
        }

        if (languageData) {
                window.languageData = languageData;
        }

        await renderLists(data);

        window.isDataLoaded = true;
        window.articleData = data;
        document.dispatchEvent(new CustomEvent('dataLoaded'));
        document.dispatchEvent(new CustomEvent('contentRerendered'));
});

document.addEventListener('languageApplied', async () => {
        if (!window.articleData || !window.isDataLoaded) {
                return;
        }

        const languageData = await fetchLanguageData(currentLang());
        if (languageData) {
                window.languageData = languageData;
        }

        await renderLists(window.articleData);
        document.dispatchEvent(new CustomEvent('contentRerendered'));
});
