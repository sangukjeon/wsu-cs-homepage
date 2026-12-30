// 학과 홈페이지 리디자인 동작 코드. 빌드 없이 브라우저에서 바로 실행돼요.
// 데이터(NOTICES, COURSES, FIELDS, LEGACY_LINKS)는 data.js에 있어요.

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

/* ---------- 화면 이동 ---------- */

const VIEWS = {
  home: { title: '메인', menu: '' },
  notices: { title: '공지사항', menu: '커뮤니티' },
  curriculum: { title: '교육과정', menu: '교육과정' },
};
const HOME_SECTIONS = ['projects', 'career', 'admission'];
let currentView = null;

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
  document.title = `${VIEWS[view].title} | AI·컴퓨터공학과 리디자인`;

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

const matchNotice = (notice, category, query) =>
  (category === ALL || notice.category === category) &&
  (!query || normalize(notice.title).includes(normalize(query)));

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
        <span class="tag">${notice.category}</span>
        <span class="notice-title">${escapeHtml(notice.title)}</span>
        <time>${notice.date.slice(5)}</time>
      </a></li>`)
    .join('');
}

const noticeRow = (notice, asPinned) => `
  <tr class="${asPinned ? 'is-pinned' : ''}">
    <td class="col-no">${asPinned || !notice.no ? `${icon('pin')}<span class="sr-only">고정</span>` : notice.no}</td>
    <td class="col-category"><span class="tag">${notice.category}</span></td>
    <td><a href="${noticeUrl(notice)}" target="_blank" rel="noopener">
      <span class="mobile-category">${notice.category}</span>${highlight(notice.title, state.query)}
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
    state.category !== ALL && `${state.category} 분류`,
    state.query && `‘${state.query}’ 검색 결과`,
  ].filter(Boolean).join(', ') || '최근 공지';
  $('#notice-count').innerHTML =
    `${escapeHtml(conditions)} <strong>${list.length}</strong>건` +
    (list.length ? ` · ${state.page} / ${pageCount}쪽` : '');

  renderPagination(pageCount);
}

function renderPagination(pageCount) {
  const nav = $('#notice-pages');
  nav.hidden = pageCount < 2;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).map((page) =>
    `<button type="button" data-page="${page}" aria-label="${page}쪽" ${page === state.page ? 'aria-current="page"' : ''}>${page}</button>`);
  nav.innerHTML = `
    <button type="button" data-page="${state.page - 1}" aria-label="이전 쪽" ${state.page === 1 ? 'disabled' : ''}>${icon('left')}</button>
    ${pages.join('')}
    <button type="button" data-page="${state.page + 1}" aria-label="다음 쪽" ${state.page === pageCount ? 'disabled' : ''}>${icon('right')}</button>`;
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

const termName = (term) => `${Math.floor(term / 2) + 1}학년 ${(term % 2) + 1}학기`;
const courseKey = (course) => `${course.name}|${course.group}`;
const isBundle = (group) => /\d$/.test(group); // '핵심 1'처럼 숫자로 끝나면 골라 듣는 묶음이에요.

function courseCard(course, selected) {
  const key = courseKey(course);
  const isSelected = key === state.course;
  const inBundle = selected && isBundle(selected.group) && course.group === selected.group;
  const className = isSelected ? 'is-selected' : inBundle ? 'is-bundle' : '';
  return `
    <button type="button" class="course field-${course.field} ${className}" aria-pressed="${isSelected}" data-course="${escapeHtml(key)}">
      <strong>${escapeHtml(course.name)}</strong>
      <span>${course.group} · ${course.credits ? `${course.credits}학점` : '묶음 6학점'}</span>
      <span class="course-field">${FIELDS[course.field].name}</span>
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
        <h3>${isNewYear ? `<strong>${year + 1}학년</strong> ` : ''}${(term % 2) + 1}학기</h3>
        <div class="term-courses">${cards.join('')}</div>
      </div>`;
  });

  const map = $('#curriculum-map');
  map.classList.toggle('is-single', !showAll);
  map.innerHTML =
    `<div class="field-head" aria-hidden="true">${FIELDS.map((field, i) => `<span class="field-${i}">${field.name}</span>`).join('')}</div>` +
    (rows.join('') || '<p class="empty">이 학년에는 해당 분야 과목이 없어요. 다른 분야를 골라 보세요.</p>');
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
        .map((course) => course.name))]
    : [];

  $('#course-name').textContent = selected.name;
  $('#course-meta').textContent = [
    terms.join(', '),
    FIELDS[selected.field].name,
    selected.group,
    selected.credits && `${selected.credits}학점`,
  ].filter(Boolean).join(' · ');
  $('#course-bundle').textContent = bundle.length
    ? `${selected.group} 묶음에 함께 있는 과목: ${bundle.join(', ')}`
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
  if (year === '2027학년도') return;
  event.target.value = '2027학년도';
  showToast(`${year} 교육과정은 아직 넣지 않았어요.`, 'https://cs.wsu.ac.kr/page/index.jsp?code=n_cs0105_2027');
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
    .filter((course) => normalize(course.name).includes(normalize(query)))
    .map((course) => [courseKey(course), course])).values()];

  const courseList = courses.slice(0, 4).map((course) => `
    <li><a href="#curriculum" data-pick="${escapeHtml(courseKey(course))}">
      <span class="notice-title">${highlight(course.name, query)}</span><small>${termName(course.term)}</small>
    </a></li>`).join('');
  const noticeList = notices.slice(0, 5).map((notice) => `
    <li><a href="${noticeUrl(notice)}" target="_blank" rel="noopener">
      <span class="notice-title">${highlight(notice.title, query)}</span><small>${notice.date}</small>
    </a></li>`).join('');

  result.innerHTML = [
    courseList && `<h3>과목</h3><ul>${courseList}</ul>`,
    noticeList && `<h3>공지</h3><ul>${noticeList}</ul>`,
    notices.length > 5 && `<button type="submit" class="text-button">공지 ${notices.length}건 모두 보기</button>`,
  ].filter(Boolean).join('') ||
    `<p>‘${escapeHtml(query)}’에 맞는 공지나 과목이 없어요. 다른 낱말로 찾아보세요.</p>`;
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
  showToast(`${link.dataset.soon} 화면은 아직 만들지 않았어요.`, LEGACY_LINKS[link.dataset.soon]);
});

/* ---------- 시작 ---------- */

renderHomeNotices();
renderNoticeBoard();
renderCurriculum();
showView(true);
