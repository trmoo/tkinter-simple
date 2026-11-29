/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  코드 칸 하나 — 편집기 · [▶ 실행] · (tkinter 면) 가짜 창 · 터미널.
 *
 *  · tkinter 코드는 가짜 tkinter 로 실행한다. 창의 단추를 누르거나 글자를 치면 연결한 함수가 실제로 불리고,
 *    그때 찍힌 글자·오류도 아래 터미널에 이어서 쌓인다(진짜 IDLE 에서처럼).
 *  · tkinter 가 아닌 칸은 미니 파이썬으로 실행해 찍힌 글자만 보여 준다.
 *  · 고친 코드는 이 브라우저에 남는다. [↺ 되돌리기] 로 노트북의 처음 코드가 돌아온다.
 */
import { h, fill } from './dom.js';
import { codeEditor, consoleView, marksOf } from './code.js';
import { createDesktop } from './window.js';
import { download } from './files.js';
import { koreanOf } from '../data/translate.js';
import { Program } from '../tk/program.js';
import { runCell } from '../engine/run.js';

/**
 * block   { cid, mode:'tk'|'py', file, s, window }
 * opts    { initial, onChange(code), onRun(result), height, rows, extra }
 *   extra  편집기 아래 단추 줄에 더 붙일 요소 (확인 문제의 [확인] 단추 등)
 */
export function runBox(block, { initial = null, onChange = null, onRun = null, height = 300, extra = null } = {}) {
  let source = initial != null ? initial : block.s;
  const isTk = block.mode === 'tk';
  const hasWin = isTk && block.window !== false;
  const codeHost = h('div', { class: 'cell-editor' });
  const outHost = h('div', { class: 'cell-out' });
  const desk = hasWin ? createDesktop({ height, emptyText: '▶ 실행을 누르면 여기에 창이 뜹니다' }) : null;
  let program = null;
  let off = null;

  let ed = null;
  function draw() {
    ed = codeEditor(source, {
      rows: Math.min(22, Math.max(3, source.replace(/\n$/, '').split('\n').length + 1)),
      onChange: (t) => { source = t; if (onChange) onChange(t === block.s ? null : t); },
      onRun: () => run(),
    });
    fill(codeHost, ed.el);
  }

  /* 터미널 — 프로그램이 찍은 것과 오류를 일어난 차례대로 */
  function paintTk() {
    const p = program;
    if (!p) return;
    const pre = h('pre', {});
    for (const L of p.log) {
      if (L.t === 'out') pre.appendChild(h('div', { class: 'c-out' }, L.s === '' ? h('span', { class: 'c-blank' }, '(빈 줄)') : L.s));
      else if (L.t === 'err') {
        const lines = L.s.split('\n');
        lines.forEach((l, i) => pre.appendChild(h('div', { class: i === lines.length - 1 ? 'c-err' : 'c-tb' }, l || ' ')));
        const ko = koreanOf(lines[lines.length - 1]);
        if (ko) pre.appendChild(h('div', { class: 'c-ko' }, ko));
      }
    }
    const notes = [];
    if (p.flash) notes.push(h('div', { class: 'note warn' }, '창이 번쩍 나타났다가 사라졌어요. mainloop( ) 이 없으면 프로그램이 곧바로 끝납니다.'));
    if (p.hung) notes.push(h('div', { class: 'note warn' }, '함수가 끝나지 않아 창이 「응답 없음」 이 되었어요. 무한 반복이 없는지 확인하세요.'));
    // 창만 띄우고 찍은 것이 없으면 터미널은 감춰 둔다 (단추를 눌러 무언가 찍히면 그때 나타난다)
    const term = p.log.length || !hasWin
      ? h('div', { class: 'console' }, h('div', { class: 'console-title' }, '터미널'),
        p.log.length ? pre : h('pre', {}, h('div', { class: 'c-dim' }, '(찍힌 것이 없어요)')))
      : null;
    fill(outHost, term, ...notes);
    // 오류가 난 줄에 표시 — 프로그램을 멈춘 오류 + 단추·bind 함수 안에서 난 오류
    const m = {};
    if (p.error && p.error.line) m[p.error.line] = 'crash';
    for (const e of p.cbErrors) if (e.line) m[e.line] = 'crash';
    ed.mark(m);
  }

  function run() {
    if (off) { off(); off = null; }
    if (isTk) {
      try {
        program = new Program(source).start();
      } catch (e) {
        fill(outHost, h('div', { class: 'note bad' }, `(앱 안의 오류) ${e.message}`));
        return null;
      }
      let seen = -1;
      off = program.on(() => {
        // 창을 누를 때마다 부르므로, 터미널에 새로 쌓인 것이 있을 때만 다시 그린다
        const n = program.log.length + program.cbErrors.length + (program.hung ? 1 : 0);
        if (n !== seen) { seen = n; paintTk(); }
      });
      if (desk) desk.show(program);
      paintTk();
      if (onRun) onRun(program);
      return program;
    }
    let r;
    try {
      r = runCell({ src: source });
    } catch (e) {
      r = { ok: false, stdout: '', stderr: `(앱 안의 오류) ${e.message}` };
    }
    const out = r.stdout.endsWith('\n') ? r.stdout.slice(0, -1) : r.stdout;
    fill(outHost, consoleView({ ok: r.ok, stdout: out, stderr: r.stderr }, { title: '터미널', empty: '(찍힌 것이 없어요)' }));
    ed.mark(marksOf(r));
    if (onRun) onRun(r);
    return r;
  }

  function reset() {
    source = block.s;
    if (onChange) onChange(null);
    draw();
  }

  draw();
  const fileName = block.file || null;
  const head = h('div', { class: 'cell-head' },
    h('span', { class: 'cell-file' }, fileName || (isTk ? 'tkinter 코드' : '파이썬 코드')),
    h('span', { class: 'spacer' }),
    fileName ? h('button', {
      class: 'btn sm ghost', title: '이 코드를 .py 파일로 받아 IDLE 에서 F5 로 실행해 보세요',
      onclick: () => download(fileName, source),
    }, '⬇ .py 받기') : null);
  const bar = h('div', { class: 'cell-bar' },
    h('button', { class: 'btn primary', onclick: () => run() }, '▶ 실행'),
    h('button', { class: 'btn ghost', onclick: () => reset(), title: '노트북의 처음 코드로 되돌립니다' }, '↺ 되돌리기'),
    extra,
    h('span', { class: 'cell-tip' }, 'Ctrl + Enter 로도 실행됩니다'));
  const el = h('div', { class: `cell ${hasWin ? 'has-win' : ''}` },
    head,
    h('div', { class: 'cell-main' },
      h('div', { class: 'cell-left' }, codeHost, bar),
      desk ? h('div', { class: 'cell-right' }, desk.el) : null),
    outHost);
  return { el, run, get source() { return source; }, set source(t) { source = t; draw(); } };
}
