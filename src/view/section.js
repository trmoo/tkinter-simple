/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  절 하나를 그린다 — 노트북의 글 칸 · 코드 칸을 차례대로.
 *    md     설명 글 (add: true 면 노트북에 없는 — 이 앱에서 덧붙인 설명. 그렇다고 밝혀 그린다)
 *    color  🎨 색 고르기 → 색상 코드 (7절, 이 앱에서 덧붙인 도구)
 *    code   코드 칸 (tkinter 는 가짜 창까지)
 *    zip    예제 파일 모두 받기
 *    quiz   확인 문제 한 문항
 *    check  마무리 체크리스트
 */
import { h, fill } from '../ui/dom.js';
import { md, inline } from '../ui/md.js';
import { runBox } from '../ui/run.js';
import { downloadZip } from '../ui/files.js';
import { quizBlock, quizScore } from './quiz.js';
import { colorTool } from './color.js';
import { store, save } from '../store.js';

/** 예제 파일 전부 — 고친 칸은 고친 코드로 */
export function exampleFiles(book) {
  const out = [];
  for (const s of book.sections) {
    for (const b of s.blocks) {
      if (b.t === 'code' && b.file) out.push({ name: b.file, text: store.code[b.cid] ?? b.s, edited: b.cid in store.code });
      if (b.t === 'quiz' && b.file && store.quiz[b.no] && store.quiz[b.no].code) out.push({ name: b.file, text: store.quiz[b.no].code, edited: true });
    }
  }
  return out;
}

/** 이 절의 코드 칸을 모두 실행해 보았나 */
export function sectionDone(sec) {
  const codes = sec.blocks.filter((b) => b.t === 'code');
  return codes.length > 0 && codes.every((b) => store.ran[b.cid]);
}

export function renderSection(sec, { book, go, onProgress }) {
  const parts = [];
  let scoreBox = null;
  const paintScore = () => {
    if (!scoreBox) return;
    const { done, total } = quizScore();
    fill(scoreBox, h('b', {}, `맞힌 문항 ${done} / ${total}`),
      h('span', { class: 'bar' }, h('i', { style: { width: `${(done / total) * 100}%` } })));
  };

  if (sec.id === 'quiz') {
    scoreBox = h('div', { class: 'score' });
    parts.push(scoreBox);
  }

  for (const b of sec.blocks) {
    if (b.t === 'md' && b.add) parts.push(h('div', { class: 'md addbox' }, h('div', { class: 'add-tag' }, '➕ 이 앱에서 덧붙인 설명'), ...md(b.s)));
    else if (b.t === 'md') parts.push(h('div', { class: 'md' }, ...md(b.s)));
    else if (b.t === 'color') parts.push(colorTool());
    else if (b.t === 'code') {
      const box = runBox(b, {
        initial: store.code[b.cid] ?? null,
        onChange: (t) => { if (t == null) delete store.code[b.cid]; else store.code[b.cid] = t; save(); },
        onRun: () => { if (!store.ran[b.cid]) { store.ran[b.cid] = true; save(); onProgress(); } },
      });
      parts.push(b.add ? h('div', { class: 'addbox add-code' }, h('div', { class: 'add-tag' }, '➕ 이 앱에서 덧붙인 예제'), box.el) : box.el);
    } else if (b.t === 'zip') parts.push(zipBox(book));
    else if (b.t === 'quiz') parts.push(quizBlock(b, { go, onScore: () => { paintScore(); onProgress(); } }));
    else if (b.t === 'check') parts.push(checkList(b));
  }
  paintScore();
  return parts;
}

/* ── 예제 모두 받기 ── */
function zipBox(book) {
  const list = h('ol', { class: 'file-list' });
  const paint = () => fill(list, ...exampleFiles(book).map((f) => h('li', {}, h('code', {}, f.name),
    f.edited ? h('span', { class: 'small' }, ' — 고친 코드') : null)));
  paint();
  return h('div', { class: 'zip' },
    h('button', { class: 'btn primary', onclick: () => downloadZip(exampleFiles(book)) }, '⬇ tkinter_예제.zip 받기'),
    h('details', {}, h('summary', {}, `담기는 파일 ${exampleFiles(book).length}개 보기`), list));
}

/* ── 마무리 체크리스트 ── */
function checkList(b) {
  const rows = b.items.map((t, i) => {
    const btn = h('button', { class: 'check-row', 'aria-pressed': 'false' },
      h('span', { class: 'box' }), h('span', {}, ...inline(t)));
    const paint = () => {
      const on = !!store.checks[i];
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    btn.addEventListener('click', () => { store.checks[i] = !store.checks[i]; save(); paint(); });
    paint();
    return btn;
  });
  return h('div', { class: 'checks' }, ...rows);
}
