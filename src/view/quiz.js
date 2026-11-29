/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  확인 문제 한 문항 — 고르기 · 빈칸 쓰기 · 코드 쓰기(자동 검사).
 *  적은 답과 맞힘 여부는 이 브라우저에만 남는다(store.quiz).
 */
import { h, fill } from '../ui/dom.js';
import { md, inline } from '../ui/md.js';
import { codeView } from '../ui/code.js';
import { runBox } from '../ui/run.js';
import { QUIZ, gradeField } from '../data/quiz.js';
import { CHECKS } from '../data/checks.js';
import { store, save } from '../store.js';

const NUMS = ['①', '②', '③', '④'];

/** 해설 목록 */
const explainBox = (q) => h('ul', { class: 'q-explain' }, ...q.explain.map((t) => h('li', {}, ...inline(t))));

/**
 * block  노트북의 문항 { no, q, body, choices?, starter?, file? }
 * go     절로 옮겨 가는 함수 (힌트의 「○절로 가기」)
 * onScore 맞힘이 바뀔 때 (점수판 다시 그리기)
 */
export function quizBlock(block, { go, onScore }) {
  const q = QUIZ[block.no];
  const mem = store.quiz[block.no] || (store.quiz[block.no] = {});
  const mark = h('span', { class: 'q-mark' });
  const feedback = h('div', { class: 'q-feedback' });
  const hintBox = h('div', { class: 'q-hint' });
  const answerBox = h('div', { class: 'q-answer' });

  const setOk = (ok) => {
    mem.ok = ok;
    save();
    mark.className = `q-mark ${ok ? 'ok' : ''}`;
    mark.textContent = ok ? '✓ 맞힘' : '';
    onScore();
  };

  const showHint = () => fill(hintBox, h('div', { class: 'note hint' },
    h('b', {}, '힌트 '), ...inline(q.hint.text), ' ',
    q.hint.see ? h('button', { class: 'link', onclick: () => go(q.hint.see) }, '그 절로 가기 →') : null));

  let body;
  if (q.kind === 'choice') body = choiceBody();
  else if (q.kind === 'fill') body = fillBody();
  else body = codeBody();

  /* ── 고르기 ── */
  function choiceBody() {
    const picks = (block.choices || []).map((c, i) => h('button', {
      class: 'pick', onclick: () => choose(i),
    }, h('span', { class: 'pick-no' }, NUMS[i]), h('span', {}, ...inline(c))));
    function paint() {
      picks.forEach((b, i) => {
        b.className = 'pick';
        if (mem.pick === i) b.classList.add(i === q.answer ? 'ok' : 'no');
      });
      if (mem.pick == null) { fill(feedback); return; }
      fill(feedback, mem.pick === q.answer
        ? h('div', { class: 'note ok' }, h('b', {}, `정답입니다 — ${NUMS[q.answer]}`), explainBox(q))
        : h('div', { class: 'note bad' }, h('b', {}, '다시 생각해 보세요.'), ' 힌트를 열어 보아도 좋습니다.'));
    }
    function choose(i) {
      mem.pick = i;
      setOk(i === q.answer);
      paint();
    }
    paint();
    return [h('div', { class: 'picks' }, ...picks),
      h('div', { class: 'q-btns' }, h('button', { class: 'btn ghost sm', onclick: showHint }, '힌트'))];
  }

  /* ── 빈칸 쓰기 ── */
  function fillBody() {
    mem.vals = mem.vals || [];
    const rows = q.fields.map((f, i) => {
      const tag = f.kind === 'text' ? 'textarea' : 'input';
      const input = h(tag, {
        class: `answer ${f.kind === 'text' ? 'prose' : 'mono'}`, spellcheck: 'false', autocomplete: 'off',
        'aria-label': `${block.no}번 ${f.label}`, rows: f.kind === 'text' ? 2 : null,
        oninput: (e) => { mem.vals[i] = e.target.value; save(); input.classList.remove('ok', 'no'); fill(msg); },
        onkeydown: (e) => { if (e.key === 'Enter' && tag === 'input') { e.preventDefault(); check(); } },
      });
      input.value = mem.vals[i] || '';
      const msg = h('div', { class: 'field-msg' });
      return { f, input, msg, el: h('div', { class: 'field' }, h('label', { class: 'field-label' }, ...inline(f.label)), input, msg) };
    });
    function check() {
      let all = true, empty = false;
      for (const r of rows) {
        const g = gradeField(r.f, r.input.value);
        r.input.classList.remove('ok', 'no');
        if (g.ok === null) { empty = true; all = false; fill(r.msg); continue; }
        r.input.classList.add(g.ok ? 'ok' : 'no');
        fill(r.msg, g.ok ? null : g.msg ? h('span', {}, ...inline(g.msg)) : null);
        if (!g.ok) all = false;
      }
      setOk(all);
      if (all) fill(feedback, h('div', { class: 'note ok' }, h('b', {}, '정답입니다.'), mustRead(), explainBox(q)));
      else fill(feedback, h('div', { class: 'note bad' }, h('b', {}, empty ? '빈 칸이 있어요.' : '아직 아니에요.'),
        empty ? ' 모든 칸을 채운 뒤 다시 확인해 보세요.' : ' 빨간 칸을 고쳐 보세요. 막히면 힌트를 열어 보세요.'));
    }
    // 이유를 쓰는 칸은 핵심 낱말만 보고 채점한다 — 모범 답과 견주어 읽게 한다
    const mustRead = () => (q.fields.some((f) => f.kind === 'text')
      ? h('div', { class: 'small' }, '이유는 핵심 낱말만 보고 채점했어요. 아래 모범 답과 견주어 읽어 보세요. — ',
        ...q.fields.filter((f) => f.kind === 'text').map((f) => h('span', {}, h('b', {}, `${f.label}: `), f.ans)))
      : null);
    const showAnswer = () => fill(answerBox, h('div', { class: 'note answer-note' },
      h('b', {}, '정답'), h('div', { class: 'answers' }, ...q.fields.map((f) => h('div', {}, h('span', { class: 'a-label' }, ...inline(f.label)), ' ', h('code', {}, f.ans)))),
      explainBox(q)));
    if (mem.ok) setTimeout(check, 0);
    return [h('div', { class: 'fields' }, ...rows.map((r) => r.el)),
      h('div', { class: 'q-btns' },
        h('button', { class: 'btn primary sm', onclick: check }, '확인'),
        h('button', { class: 'btn ghost sm', onclick: showHint }, '힌트'),
        h('button', { class: 'btn ghost sm', onclick: showAnswer }, '정답 보기'))];
  }

  /* ── 코드 쓰기 (16~18번) ── */
  function codeBody() {
    const checkBtn = h('button', { class: 'btn ok', onclick: () => check() }, '확인');
    const box = runBox({ cid: `q${block.no}`, mode: 'tk', window: true, file: block.file, s: block.starter }, {
      initial: mem.code ?? null,
      onChange: (t) => { mem.code = t; save(); },
      extra: checkBtn,
      height: 320,
    });
    function check() {
      const results = CHECKS[q.check](box.source);
      const ok = results.length > 0 && results.every((r) => r.ok);
      setOk(ok);
      fill(feedback, h('div', { class: `note ${ok ? 'ok' : 'bad'}` },
        h('b', {}, ok ? '모두 통과했습니다.' : '아직 아니에요 — 앱이 창을 하나 더 띄워 눌러 본 결과입니다.'),
        h('ul', { class: 'checklist' }, ...results.map((r) => h('li', { class: r.ok ? 'ok' : 'no' }, h('span', { class: 'tick' }, r.ok ? '✓' : '✗'), r.text))),
        ok ? explainBox(q) : null));
    }
    const showAnswer = () => fill(answerBox, h('div', { class: 'note answer-note' },
      h('b', {}, '모범 답안'), h('div', { class: 'small' }, '먼저 스스로 해 본 뒤에 견주어 보세요. 같은 결과를 내는 다른 코드도 정답입니다.'),
      codeView(q.solution), explainBox(q)));
    return [box.el,
      h('div', { class: 'q-btns' },
        h('button', { class: 'btn ghost sm', onclick: showHint }, '힌트'),
        h('button', { class: 'btn ghost sm', onclick: showAnswer }, '모범 답안 보기'))];
  }

  setOk(!!mem.ok);
  return h('section', { class: 'q', id: `q${block.no}` },
    h('div', { class: 'q-head' }, h('span', { class: 'q-no' }, `${block.no}`), h('h3', { class: 'q-title' }, ...inline(block.q)), mark),
    block.body ? h('div', { class: 'md q-body' }, ...md(block.body)) : null,
    ...body, feedback, hintBox, answerBox);
}

/** 맞힌 문항 수 */
export function quizScore() {
  const nos = Object.keys(QUIZ);
  return { done: nos.filter((n) => store.quiz[n] && store.quiz[n].ok).length, total: nos.length };
}
