// 학과 홈페이지 리디자인 동작 코드. 빌드 없이 브라우저에서 바로 실행돼요.
// 데이터(NOTICES, COURSES, FIELDS, LEGACY_LINKS)는 data.js에, 영어 글(EN)은 en.js에 있어요.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const normalize = (text) => text.toLowerCase().replace(/\s/g, '');
const noticeUrl = (notice) => `https://cs.wsu.ac.kr/board/read.jsp?id=${notice.id}&code=cs0501`;
const icon = (name, size = 20) =>
  `<svg class="icon" width="${size}" height="${size}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

const ALL = '전체';
const PAGE_SIZE = 10;
const HOME_NOTICE_COUNT = 5;

const state = {
  homeCategory: ALL,
  category: ALL,
  query: '',
  page: 1,
  // 휴대폰에서는 너무 길어지지 않게 1학년부터 보여줘요.
  year: window.matchMedia('(max-width: 639.98px)').matches ? 0 : -1, // -1은 전체 학년
  field: -1, // -1은 전체 분야
  course: '', // 선택한 과목의 key
};

/* ---------- 언어 ---------- */

// 주소의 ?lang=en이 먼저이고, 없으면 지난번에 고른 언어를 써요.
let lang = 'ko';
try {
  lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang');
} catch { /* 저장소를 못 쓰는 환경이면 한국어로 시작해요. */ }
if (lang !== 'en') lang = 'ko';

// 한국어 원문을 지금 언어로 바꾸고, {이름} 자리에 값을 넣어요.
const t = (text, values = {}) =>
  ((lang === 'en' && EN[text]) || text).replace(/{(\w+)}/g, (_, name) => values[name]);

// index.html에 적힌 한국어 글과 속성을 기억해 두고, 언어를 바꿀 때마다 원문에서 다시 옮겨요.
const HANGUL = /[가-힣]/;
const staticTexts = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const node = walker.currentNode;
  if (HANGUL.test(node.data)) staticTexts.push({ source: node.data, set: (text) => { node.data = text; } });
}
['aria-label', 'alt', 'placeholder'].forEach((name) => $$(`[${name}]:not([data-lang])`).forEach((el) => {
  const source = el.getAttribute(name);
  if (HANGUL.test(source)) staticTexts.push({ source, set: (text) => el.setAttribute(name, text) });
}));

function applyLanguage() {
  document.documentElement.lang = lang;
  staticTexts.forEach(({ source, set }) => set(source.replace(source.trim(), t(source.trim()))));
  $$('[data-lang]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  });
}

$('.language').addEventListener('click', (event) => {
  const next = event.target.closest('[data-lang]')?.dataset.lang;
  if (!next || next === lang) return;
  lang = next;
  try { localStorage.setItem('lang', lang); } catch { /* 기억하지 못해도 화면은 바뀌어요. */ }
  const url = new URL(location.href);
  if (lang === 'en') url.searchParams.set('lang', 'en');
  else url.searchParams.delete('lang');
  try { history.replaceState(null, '', url); } catch { /* 파일로 열면 주소를 못 바꿀 수 있어요. */ }

  toast.classList.remove('is-open');
  applyLanguage();
  renderHomeNotices();
  searchNotices(''); // 찾던 낱말은 언어가 달라져서 지워요.
  renderCurriculum();
  setTitle();
});

/* ---------- 화면 이동 ---------- */

const VIEWS = {
  home: { title: '메인', menu: '' },
  notices: { title: '공지사항', menu: '커뮤니티' },
  curriculum: { title: '교육과정', menu: '교육과정' },
};
const HOME_SECTIONS = ['projects', 'career', 'admission'];
let currentView = null;

const setTitle = () => {
  document.title = t('{title} | AI·컴퓨터공학과 리디자인', { title: t(VIEWS[currentView].title) });
};

function showView(isFirst = false) {
  const hash = location.hash.slice(1);
  const section = HOME_SECTIONS.includes(hash) ? hash : null;
  const view = !section && VIEWS[hash] ? hash : 'home';
  const changed = view !== currentView;
  currentView = view;

  $$('[data-view]').forEach((el) => { el.hidden = el.dataset.view !== view; });
  $$('.gnb a').forEach((link) => {
    if (link.dataset.menu === VIEWS[view].menu) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  setTitle();

  if (section) {
    document.getElementById(section).scrollIntoView();
  } else if (changed && !isFirst) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    $(`[data-view="${view}"] h1`).focus({ preventScroll: true });
  }
}

window.addEventListener('hashchange', () => showView());

// 이미 보고 있는 화면의 메뉴를 다시 누르면 맨 위로 올라가요.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]:not([data-soon], .skip-link)');
  if (!link || link.getAttribute('href') !== location.hash) return;
  event.preventDefault();
  currentView = null;
  showView();
});

$('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  $('#main').focus();
});

/* ---------- 공지 ---------- */

// 영어 화면에서는 한국어 원문으로도 찾을 수 있어요.
const matchText = (text, query) =>
  [text, t(text)].some((title) => normalize(title).includes(normalize(query)));
const matchNotice = (notice, category, query) =>
  (category === ALL || notice.category === category) &&
  (!query || matchText(notice.title, query));

function highlight(text, query) {
  const start = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (start < 0) return escapeHtml(text);
  const end = start + query.length;
  return `${escapeHtml(text.slice(0, start))}<mark>${escapeHtml(text.slice(start, end))}</mark>${escapeHtml(text.slice(end))}`;
}

function pressChip(group, value) {
  $$(`[data-chips="${group}"] .chip`).forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.dataset.value === String(value)));
  });
}

function renderHomeNotices() {
  pressChip('home', state.homeCategory);
  $('#home-notices').innerHTML = NOTICES
    .filter((notice) => !notice.pinned && matchNotice(notice, state.homeCategory))
    .slice(0, HOME_NOTICE_COUNT)
    .map((notice) => `
      <li><a href="${noticeUrl(notice)}" target="_blank" rel="noopener">
        <span class="tag">${t(notice.category)}</span>
        <span class="notice-title">${escapeHtml(t(notice.title))}</span>
        <time>${notice.date.slice(5)}</time>
      </a></li>`)
    .join('');
}

const noticeRow = (notice, asPinned) => `
  <tr class="${asPinned ? 'is-pinned' : ''}">
    <td class="col-no">${asPinned || !notice.no ? `${icon('pin')}<span class="sr-only">${t('고정')}</span>` : notice.no}</td>
    <td class="col-category"><span class="tag">${t(notice.category)}</span></td>
    <td><a href="${noticeUrl(notice)}" target="_blank" rel="noopener">
      <span class="mobile-category">${t(notice.category)}</span>${highlight(t(notice.title), state.query)}
    </a></td>
    <td class="col-date">${notice.date}</td>
    <td class="col-views">${notice.views}</td>
  </tr>`;

function renderNoticeBoard() {
  pressChip('board', state.category);

  const filtered = state.category !== ALL || state.query !== '';
  const list = NOTICES.filter((notice) =>
    filtered ? matchNotice(notice, state.category, state.query) : notice.no);
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  state.page = Math.min(state.page, pageCount);

  // 고정 공지는 조건이 없는 첫 쪽에만 따로 보여줘요.
  const pinned = !filtered && state.page === 1 ? NOTICES.filter((notice) => notice.pinned) : [];
  const rows = list.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
  $('#notice-rows').innerHTML =
    pinned.map((notice) => noticeRow(notice, true)).join('') +
    rows.map((notice) => noticeRow(notice, false)).join('');

  $('#notice-table').hidden = list.length === 0;
  $('#notice-empty').hidden = list.length > 0;
  $('#notice-reset').hidden = !filtered;

  const conditions = [
    state.category !== ALL && t('{category} 분류', { category: t(state.category) }),
    state.query && t('‘{query}’ 검색 결과', { query: state.query }),
  ].filter(Boolean).join(', ') || t('최근 공지');
  $('#notice-count').innerHTML =
    t('{conditions} <strong>{count}</strong>건', { conditions: escapeHtml(conditions), count: list.length }) +
    (list.length ? ` · ${t('{page} / {total}쪽', { page: state.page, total: pageCount })}` : '');

  renderPagination(pageCount);
}

function renderPagination(pageCount) {
  const nav = $('#notice-pages');
  nav.hidden = pageCount < 2;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).map((page) =>
    `<button type="button" data-page="${page}" aria-label="${t('{page}쪽', { page })}" ${page === state.page ? 'aria-current="page"' : ''}>${page}</button>`);
  nav.innerHTML = `
    <button type="button" data-page="${state.page - 1}" aria-label="${t('이전 쪽')}" ${state.page === 1 ? 'disabled' : ''}>${icon('left')}</button>
    ${pages.join('')}
    <button type="button" data-page="${state.page + 1}" aria-label="${t('다음 쪽')}" ${state.page === pageCount ? 'disabled' : ''}>${icon('right')}</button>`;
}

function searchNotices(query, category = state.category) {
  Object.assign(state, { query: query.trim(), category, page: 1 });
  $('#notice-query').value = state.query;
  renderNoticeBoard();
}

$('#notice-form').addEventListener('submit', (event) => {
  event.preventDefault();
  searchNotices($('#notice-query').value);
});
$('#notice-query').addEventListener('input', (event) => {
  if (!event.target.value && state.query) searchNotices('');
});
$$('[data-reset]').forEach((button) => button.addEventListener('click', () => {
  searchNotices('', ALL);
  $('#notice-query').focus();
}));
$('#notice-pages').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  state.page = Number(button.dataset.page);
  renderNoticeBoard();
  $('#notice-count').focus({ preventScroll: true });
  $('#notice-count').scrollIntoView({ block: 'start' });
});

/* ---------- 교육과정 ---------- */

const termName = (term) =>
  t('{year}학년 {semester}학기', { year: Math.floor(term / 2) + 1, semester: (term % 2) + 1 });
const courseKey = (course) => `${course.name}|${course.group}`;
const isBundle = (group) => /\d$/.test(group); // '핵심 1'처럼 숫자로 끝나면 골라 듣는 묶음이에요.

function courseCard(course, selected) {
  const key = courseKey(course);
  const isSelected = key === state.course;
  const inBundle = selected && isBundle(selected.group) && course.group === selected.group;
  const className = isSelected ? 'is-selected' : inBundle ? 'is-bundle' : '';
  return `
    <button type="button" class="course field-${course.field} ${className}" aria-pressed="${isSelected}" data-course="${escapeHtml(key)}">
      <strong>${escapeHtml(t(course.name))}</strong>
      <span>${t(course.group)} · ${course.credits ? t('{credits}학점', course) : t('묶음 6학점')}</span>
      <span class="course-field">${escapeHtml(t(FIELDS[course.field].name))}</span>
    </button>`;
}

function renderCurriculum() {
  pressChip('year', state.year);
  pressChip('field', state.field);
  const showAll = state.field < 0;
  const selected = COURSES.find((course) => courseKey(course) === state.course);

  let lastYear = -1;
  const rows = Array.from({ length: 8 }, (_, term) => {
    const year = Math.floor(term / 2);
    const courses = COURSES.filter((course) =>
      course.term === term &&
      (state.year < 0 || year === state.year) &&
      (showAll || course.field === state.field));
    if (!courses.length) return '';

    const isNewYear = year !== lastYear;
    lastYear = year;
    const cards = showAll
      ? FIELDS.map((_, field) =>
          `<div class="term-column">${courses.filter((c) => c.field === field).map((c) => courseCard(c, selected)).join('')}</div>`)
      : courses.map((c) => courseCard(c, selected));
    return `
      <div class="term ${isNewYear ? 'is-new-year' : ''}">
        <h3>${isNewYear ? `<strong>${t('{year}학년', { year: year + 1 })}</strong> ` : ''}${t('{semester}학기', { semester: (term % 2) + 1 })}</h3>
        <div class="term-courses">${cards.join('')}</div>
      </div>`;
  });

  const map = $('#curriculum-map');
  map.classList.toggle('is-single', !showAll);
  map.innerHTML =
    `<div class="field-head" aria-hidden="true">${FIELDS.map((field, i) => `<span class="field-${i}">${escapeHtml(t(field.name))}</span>`).join('')}</div>` +
    (rows.join('') || `<p class="empty">${t('이 학년에는 해당 분야 과목이 없어요. 다른 분야를 골라 보세요.')}</p>`);
  renderCourseInfo(selected);
}

function renderCourseInfo(selected) {
  $('#course-info').classList.toggle('is-open', Boolean(selected));
  if (!selected) return;

  const terms = [...new Set(COURSES
    .filter((course) => courseKey(course) === state.course)
    .map((course) => termName(course.term)))];
  const bundle = isBundle(selected.group)
    ? [...new Set(COURSES
        .filter((course) => course.group === selected.group && course.name !== selected.name)
        .map((course) => t(course.name)))]
    : [];

  $('#course-name').textContent = t(selected.name);
  $('#course-meta').textContent = [
    terms.join(', '),
    t(FIELDS[selected.field].name),
    t(selected.group),
    selected.credits && t('{credits}학점', selected),
  ].filter(Boolean).join(' · ');
  $('#course-bundle').textContent = bundle.length
    ? t('{group} 묶음에 함께 있는 과목: {courses}', { group: t(selected.group), courses: bundle.join(', ') })
    : '';
}

$('#curriculum-map').addEventListener('click', (event) => {
  const card = event.target.closest('.course');
  if (!card) return;
  const index = $$('.course').indexOf(card);
  state.course = state.course === card.dataset.course ? '' : card.dataset.course;
  renderCurriculum();
  $$('.course')[index]?.focus({ preventScroll: true });
});
$('#course-close').addEventListener('click', () => {
  const key = state.course;
  state.course = '';
  renderCurriculum();
  $$('.course').find((card) => card.dataset.course === key)?.focus({ preventScroll: true });
});
$('#entry-year').addEventListener('change', (event) => {
  const year = event.target.value;
  if (year === '2027') return;
  event.target.value = '2027';
  showToast(t('{year}학년도 교육과정은 아직 넣지 않았어요.', { year }), 'https://cs.wsu.ac.kr/page/index.jsp?code=n_cs0105_2027');
});

/* ---------- 분류 버튼 ---------- */

document.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;
  const { value } = chip.dataset;
  switch (chip.closest('[data-chips]').dataset.chips) {
    case 'home':
      state.homeCategory = value;
      renderHomeNotices();
      break;
    case 'board':
      Object.assign(state, { category: value, page: 1 });
      renderNoticeBoard();
      break;
    case 'year':
      Object.assign(state, { year: Number(value), course: '' });
      renderCurriculum();
      break;
    default:
      Object.assign(state, { field: Number(value), course: '' });
      renderCurriculum();
  }
});

/* ---------- 창: 전체 메뉴, 검색, 만든 사람 ---------- */

const searchDialog = $('#search-dialog');
const searchInput = $('#search-input');

$$('[data-open]').forEach((button) => button.addEventListener('click', () => {
  if (button.dataset.open === 'search-dialog') {
    searchInput.value = '';
    renderSuggestions();
  }
  document.getElementById(button.dataset.open).showModal();
  if (button.dataset.open === 'search-dialog') searchInput.focus();
}));

// 닫기 버튼, 창 바깥, 창 안의 링크를 누르면 닫혀요. Esc는 <dialog>가 처리해요.
$$('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => {
  if (event.target === dialog || event.target.closest('[data-close], a')) dialog.close();
}));

function renderSuggestions() {
  const query = searchInput.value.trim();
  const result = $('#search-result');
  $('#search-keywords').hidden = query !== '';
  if (!query) {
    result.innerHTML = '';
    return;
  }

  const notices = NOTICES.filter((notice) => notice.no && matchNotice(notice, ALL, query));
  const courses = [...new Map(COURSES
    .filter((course) => matchText(course.name, query))
    .map((course) => [courseKey(course), course])).values()];

  const courseList = courses.slice(0, 4).map((course) => `
    <li><a href="#curriculum" data-pick="${escapeHtml(courseKey(course))}">
      <span class="notice-title">${highlight(t(course.name), query)}</span><small>${termName(course.term)}</small>
    </a></li>`).join('');
  const noticeList = notices.slice(0, 5).map((notice) => `
    <li><a href="${noticeUrl(notice)}" target="_blank" rel="noopener">
      <span class="notice-title">${highlight(t(notice.title), query)}</span><small>${notice.date}</small>
    </a></li>`).join('');

  result.innerHTML = [
    courseList && `<h3>${t('과목')}</h3><ul>${courseList}</ul>`,
    noticeList && `<h3>${t('공지')}</h3><ul>${noticeList}</ul>`,
    notices.length > 5 && `<button type="submit" class="text-button">${t('공지 {count}건 모두 보기', { count: notices.length })}</button>`,
  ].filter(Boolean).join('') ||
    `<p>${t('‘{query}’에 맞는 공지나 과목이 없어요. 다른 낱말로 찾아보세요.', { query: escapeHtml(query) })}</p>`;
}

searchInput.addEventListener('input', renderSuggestions);
$('#search-keywords').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  searchInput.value = button.textContent;
  renderSuggestions();
  searchInput.focus();
});
$('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    searchInput.focus();
    return;
  }
  searchDialog.close();
  searchNotices(query, ALL);
  location.hash = 'notices';
});
$('#search-result').addEventListener('click', (event) => {
  const link = event.target.closest('[data-pick]');
  if (!link) return;
  const picked = COURSES.find((course) => courseKey(course) === link.dataset.pick);
  Object.assign(state, {
    course: link.dataset.pick,
    field: -1,
    year: state.year < 0 ? -1 : Math.floor(picked.term / 2),
  });
  renderCurriculum();
  setTimeout(() => $('.course.is-selected')?.scrollIntoView({ block: 'center' }), 60);
});

/* ---------- 알림 ---------- */

const toast = $('#toast');
let toastTimer;

function showToast(message, link) {
  $('#toast-message').textContent = message;
  $('#toast-link').hidden = !link;
  if (link) $('#toast-link').href = link;
  toast.classList.add('is-open');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 7000);
}

function hideToast() {
  // 읽거나 누르는 중이면 잠시 더 보여줘요.
  if (toast.matches(':hover, :focus-within')) {
    toastTimer = setTimeout(hideToast, 2000);
    return;
  }
  toast.classList.remove('is-open');
}

$('#toast-close').addEventListener('click', () => {
  clearTimeout(toastTimer);
  toast.classList.remove('is-open');
});

document.addEventListener('click', (event) => {
  const link = event.target.closest('[data-soon]');
  if (!link) return;
  event.preventDefault();
  showToast(t('{name} 화면은 아직 만들지 않았어요.', { name: t(link.dataset.soon) }), LEGACY_LINKS[link.dataset.soon]);
});

/* ---------- 시작 ---------- */

applyLanguage();
renderHomeNotices();
renderNoticeBoard();
renderCurriculum();
showView(true);
