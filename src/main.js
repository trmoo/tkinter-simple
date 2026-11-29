/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  학교 수업 목적으로만 이용해 주세요. 무단 배포·상업적 이용을 금합니다.
 *
 *  앱의 뼈대 — 왼쪽 목차 · 오른쪽에 한 번에 한 절 · 아래 [이전]/[다음].
 *  내용은 모두 노트북(13장_tkinter_GUI.ipynb)에서 온다 → src/data/notebook.json (npm run data).
 *  주소 끝의 #s4 처럼 절을 바로 열 수 있다.
 */
import './style-window.css';
import './style.css';
import BOOK from './data/notebook.json' with { type: 'json' };
import { h, fill, beginScreen, modal, toast } from './ui/dom.js';
import { renderSection, sectionDone, exampleFiles } from './view/section.js';
import { quizScore } from './view/quiz.js';
import { downloadZip } from './ui/files.js';
import { store, save, clearAll } from './store.js';

const SECTIONS = BOOK.sections;
const byId = (id) => SECTIONS.find((s) => s.id === id);
const label = (s) => (s.no != null ? `${s.no}. ${s.title}` : s.title);

const app = document.getElementById('app');
const nav = h('nav', { class: 'toc', 'aria-label': '목차' });
const main = h('main', { class: 'page', tabIndex: -1 });

let current = null;

/* ── 목차 ── */
function paintNav() {
  const { done, total } = quizScore();
  fill(nav, h('div', { class: 'toc-title' }, '목차'),
    ...SECTIONS.map((s) => {
      let tail = null;
      if (s.id === 'quiz') tail = h('span', { class: 'toc-tail' }, `${done}/${total}`);
      else if (sectionDone(s)) tail = h('span', { class: 'toc-tail ok', title: '코드 칸을 모두 실행해 보았어요' }, '✓');
      return h('a', {
        class: `toc-item ${s.id === current ? 'on' : ''}`, href: `#${s.id}`,
        'aria-current': s.id === current ? 'page' : null,
      }, h('span', { class: 'toc-label' }, label(s)), tail);
    }));
}

/* ── 절 하나 ── */
function show(id, { scroll = true } = {}) {
  const sec = byId(id) || SECTIONS[0];
  current = sec.id;
  store.last = sec.id;
  save();
  beginScreen();                       // 앞 절의 가짜 창 · 타이머를 걷어 낸다
  const i = SECTIONS.indexOf(sec);
  const prev = SECTIONS[i - 1], next = SECTIONS[i + 1];
  const kicker = sec.no != null ? `13장 · ${sec.no}절` : sec.id === 'start' ? '고등학교 정보 · 파이썬 실습 자료집' : '13장';
  fill(main,
    h('header', { class: 'page-head' },
      h('div', { class: 'kicker' }, kicker),
      h('h2', {}, sec.id === 'start' ? BOOK.title : label(sec))),
    ...renderSection(sec, { book: BOOK, go, onProgress: paintNav }),
    h('div', { class: 'pager' },
      prev ? h('a', { class: 'pager-btn', href: `#${prev.id}` }, h('span', { class: 'small' }, '이전'), h('span', {}, `← ${label(prev)}`)) : h('span'),
      next ? h('a', { class: 'pager-btn next', href: `#${next.id}` }, h('span', { class: 'small' }, '다음'), h('span', {}, `${label(next)} →`)) : h('span')));
  paintNav();
  if (scroll) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  // 목차 안에서만 지금 절이 보이게 옮긴다 (scrollIntoView 는 페이지까지 움직여서 쓰지 않는다)
  const link = nav.querySelector('.toc-item.on');
  if (link) {
    if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = link.offsetLeft - nav.clientWidth / 2 + link.offsetWidth / 2;
    else if (link.offsetTop < nav.scrollTop || link.offsetTop > nav.scrollTop + nav.clientHeight - 40) nav.scrollTop = link.offsetTop - 80;
  }
}

function go(id) {
  if (location.hash === `#${id}`) show(id);
  else location.hash = id;
}

/* ── 머리말 ── */
const header = h('header', { class: 'top' },
  h('a', { class: 'brand', href: '#start' }, h('span', { class: 'brand-name' }, 'tkinter 기초 실습'),
    h('span', { class: 'brand-sub' }, '고등학교 정보 · 파이썬 13장')),
  h('span', { class: 'spacer' }),
  h('button', { class: 'btn ghost sm', onclick: () => downloadZip(exampleFiles(BOOK)), title: '예제를 .py 파일로 모두 받아 IDLE 에서 실행해 보세요' }, '⬇ 예제 모두 받기'),
  h('button', {
    class: 'btn ghost sm', onclick: async () => {
      const yes = await modal('기록 지우기', '이 브라우저에 남은 기록(고친 코드 · 확인 문제의 답 · 체크리스트)을 모두 지울까요? 되돌릴 수 없습니다.', { ok: '지우기', cancel: '그만두기' });
      if (!yes) return;
      clearAll();
      toast('기록을 모두 지웠습니다.');
      go('start');
    },
  }, '기록 지우기'));

const footer = h('footer', { class: 'foot' },
  h('div', {}, '© 2026 티쳐무 · 모든 권리 보유 · 학교 수업 목적으로만 이용해 주세요.'),
  h('div', { class: 'small' }, `글과 코드는 실습 노트북 「${BOOK.source}」 에서 옮겼습니다. 가짜 창은 진짜 tkinter 와 같은 모습이 되도록 맞추었지만, 마지막 확인은 IDLE 에서 해 보세요.`));

fill(app, header, h('div', { class: 'body' }, nav, main), footer);

window.addEventListener('hashchange', () => show(location.hash.slice(1)));
const first = location.hash.slice(1);
show(byId(first) ? first : (byId(store.last) ? store.last : 'start'), { scroll: false });
