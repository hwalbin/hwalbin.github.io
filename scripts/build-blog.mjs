import { existsSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOMParser, parseHTML } from 'linkedom';
import MarkdownIt from 'markdown-it';

const root = fileURLToPath(new URL('../', import.meta.url));
const template = readFileSync(join(root, 'blog/archive.html.in'), 'utf8');
const { document } = parseHTML(template);
const markdown = new MarkdownIt({ html: false });
const posts = new Map();

function readPost(file, topic) {
  const name = basename(file);
  const match = /^((\d{4}-\d{2}-\d{2})-[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*)(\.en)?\.md$/u.exec(name.normalize('NFC'));
  if (!match) throw new Error('글 파일명을 YYYY-MM-DD-글이름[.en].md 형식으로 적어 주세요. ' + file);
  const [, slug, date, english] = match;
  const timestamp = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
    throw new Error('발행일을 확인해 주세요. ' + file);
  }
  const content = document.createElement('div');
  content.innerHTML = markdown.render(readFileSync(file, 'utf8'));
  const heading = content.firstElementChild;
  if (heading?.localName !== 'h1' || !heading.textContent.trim() || !heading.nextElementSibling) {
    throw new Error('첫 줄에 # 제목을 쓰고 본문을 추가해 주세요. ' + file);
  }
  const title = heading.textContent.trim();
  heading.remove();
  const lang = english ? 'en' : 'ko';
  const route = (english ? '/en' : '') + '/posts/' + slug;
  if (posts.has(route) || document.getElementById(route)) throw new Error('중복된 글 주소 ' + route);
  posts.set(route, { slug, date, lang, route, topic, title, content });
}

function removeTemplateNode(node) {
  if (!node) return;
  const indent = node.previousSibling;
  if (indent?.nodeType === 3 && !indent.textContent.trim()) indent.remove();
  node.remove();
}

function addArticle(edition, post, topicPanel) {
  const { content, date, lang, route, slug, title } = post;
  const otherRoute = (lang === 'ko' ? '/en' : '') + '/posts/' + slug;
  const translation = posts.has(otherRoute) ? otherRoute : topicPanel.dataset.translation;
  const article = edition.querySelector('.article-page').cloneNode(true);
  removeTemplateNode(article.querySelector('[data-redirect]'));
  article.id = route;
  article.dataset.collection = slug;
  article.dataset.title = title + ' · ' + edition.querySelector('.cover h1').textContent;
  article.dataset.translation = translation;
  const heading = article.querySelector('h1');
  heading.id = lang + '-' + slug + '-title';
  heading.textContent = title;
  article.querySelector('.category').textContent = topicPanel.getAttribute('aria-label');
  const time = article.querySelector('time');
  time.setAttribute('datetime', date);
  time.textContent = date.replaceAll('-', '.');
  const back = article.querySelector('.archive-back');
  back.dataset.default = topicPanel.dataset.route;
  back.setAttribute('href', '#' + back.dataset.default);

  const intro = content.firstElementChild;
  const standfirst = article.querySelector('.standfirst');
  article.dataset.description = content.querySelector('p')?.textContent.trim() || title;
  if (intro?.localName === 'p' && intro.textContent.trim() && !intro.querySelector('img')) {
    standfirst.replaceChildren(...intro.childNodes);
    intro.remove();
  } else {
    removeTemplateNode(standfirst);
  }
  const body = article.querySelector('.reading-text');
  body.replaceChildren(...content.childNodes);
  for (const table of body.querySelectorAll('table')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    table.replaceWith(wrapper);
    table.className = 'version-table';
    wrapper.append(table);
  }

  const toc = article.querySelector('.toc');
  const details = toc.querySelector('details');
  details.querySelectorAll('a').forEach(removeTemplateNode);
  const headings = body.querySelectorAll('h2');
  headings.forEach((section, index) => {
    section.id = lang + '-' + slug + '-section-' + (index + 1);
    section.setAttribute('tabindex', '-1');
    const link = document.createElement('a');
    link.setAttribute('href', '#' + section.id);
    link.textContent = section.textContent;
    details.append(link);
  });
  if (!headings.length) removeTemplateNode(toc);
  edition.querySelector('.feed-view').before(article);

  // With scripts disabled these controls follow the visible article via CSS :target.
  for (const sample of edition.querySelectorAll('noscript .static-control[data-for="all"]')) {
    const control = sample.cloneNode(true);
    control.dataset.for = slug;
    control.setAttribute('href', '#' + (control.classList.contains('skip') ? heading.id : translation));
    sample.parentNode.append(control);
  }
  return article;
}

function addArchiveRow(panel, all, article) {
  let list = panel.querySelector('.entries');
  if (!list) {
    list = all.querySelector('.entries').cloneNode(false);
    panel.querySelector('.empty').replaceWith(list, all.querySelector('.search-empty').cloneNode(true));
  }
  const row = all.querySelector('li[data-entry]').cloneNode(true);
  row.dataset.entry = article.id;
  const heading = row.querySelector('.post-title');
  const link = heading.querySelector('a');
  link.setAttribute('href', '#' + article.id);
  link.textContent = article.querySelector('h1').textContent;
  heading.replaceChildren(link);
  heading.id = panel.querySelector('[data-main-target]').id + '-' + article.dataset.collection;
  row.querySelector('.post-row').setAttribute('aria-labelledby', heading.id);
  row.querySelector('.entry-topic').textContent = article.querySelector('.category').textContent;
  const time = article.querySelector('time').cloneNode(true);
  time.className = 'entry-date';
  row.querySelector('time').replaceWith(time);
  const older = Array.from(list.children).find(entry =>
    entry.querySelector('time').getAttribute('datetime') < time.getAttribute('datetime'));
  list.insertBefore(row, older || null);
}

function addFeedItem(feed, article, date) {
  const channel = feed.querySelector('channel');
  const item = feed.createElement('item');
  const url = 'hwalbinblog.html#' + article.id;
  const published = new Date(date + 'T00:00:00+09:00');
  const fields = {
    title: article.querySelector('h1').textContent, link: url, guid: url,
    category: article.querySelector('.category').textContent, pubDate: published.toUTCString(),
    description: article.dataset.description,
  };
  for (const [tag, value] of Object.entries(fields)) {
    const element = feed.createElement(tag);
    element.textContent = value;
    item.append(element);
  }
  const older = Array.from(channel.querySelectorAll('item')).find(entry =>
    Date.parse(entry.querySelector('pubDate').textContent) < published.getTime());
  channel.insertBefore(item, older || null);
}

function renderEdition(edition, articles) {
  const all = edition.querySelector('.archive-panel[data-collection="all"]');
  const feedText = edition.querySelector('.feed-xml');
  const feed = new DOMParser().parseFromString(feedText.textContent, 'text/xml');
  for (const post of articles) {
    const panel = edition.querySelector('.archive-panel[data-collection="' + post.topic + '"]');
    const article = addArticle(edition, post, panel);
    addArchiveRow(all, all, article);
    addArchiveRow(panel, all, article);
    addFeedItem(feed, article, post.date);
  }
  edition.querySelector('.cover-link').setAttribute('href', all.querySelector('.post-link').getAttribute('href'));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + feed.documentElement.toString();
  feedText.textContent = xml;
  const uri = 'data:application/rss+xml;charset=utf-8,' + encodeURIComponent(xml);
  edition.querySelector('.feed-download').setAttribute('href', uri);
  if (edition.lang === 'ko') document.querySelector('link[rel="alternate"]').setAttribute('href', uri);
}

for (const topic of ['news', 'writeups', 'notes']) {
  const directory = join(root, 'blog/posts', topic);
  if (!existsSync(directory)) continue;
  for (const file of readdirSync(directory).filter(name => name.endsWith('.md')).sort()) {
    readPost(join(directory, file), topic);
  }
}
if (posts.size) {
  const slugs = new Set();
  for (const edition of document.querySelectorAll('.edition')) {
    const articles = Array.from(posts.values()).filter(post => post.lang === edition.lang);
    if (articles.length) renderEdition(edition, articles);
    for (const post of articles) slugs.add(post.slug);
  }
  const style = document.createElement('style');
  style.textContent = Array.from(slugs, slug => {
    const match = '[data-collection="' + slug + '"]';
    return 'html:not(.has-router) .edition:has(' + match + ':target, ' + match + ' :target) .static-control[data-for="' + slug + '"]';
  }).join(',\n') + ' { display: inline-flex; }\n';
  document.head.append(style);
}

const output = posts.size ? document.toString() : template;
const destination = join(root, 'hwalbinblog.html');
if (!existsSync(destination) || readFileSync(destination, 'utf8') !== output) {
  const temporary = join(dirname(destination), '.blog-' + randomUUID() + '.tmp');
  try {
    writeFileSync(temporary, output, 'utf8');
    renameSync(temporary, destination);
  } finally {
    rmSync(temporary, { force: true });
  }
}
