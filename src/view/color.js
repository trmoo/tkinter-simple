/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  🎨 색 고르기 → 색상 코드 (7절 「색」 에 이 앱이 덧붙인 도구)
 *
 *  고르는 길이 셋이고, 어느 쪽으로 고쳐도 나머지가 함께 바뀐다.
 *    ① 팔레트(브라우저의 색 고르기 창)   ② 빨강·초록·파랑 막대(0~255)   ③ 16진수를 직접 적기
 *  그리고 tkinter 색 이름 단추를 누르면 그 이름이 어떤 16진수인지 보여 준다(진짜 Tk 8.6 에서 잰 값).
 *  고른 색은 저장하지 않는다(절을 옮기면 처음 색 #FF8800 으로 돌아온다).
 */
import { h, fill, toast } from '../ui/dom.js';
import { byteHex, clamp, toHex, explainByte, readHex, textOn, hexOfName, namesOf, nearestName } from '../lib/hexcolor.js';

const START = { r: 255, g: 136, b: 0 };   // 노트북 글에 나온 "#FF8800"
const CHIPS = ['red', 'orange', 'yellow', 'green', 'lime', 'blue', 'violet', 'skyblue', 'pink', 'white', 'gray', 'black'];
const LIGHTS = [
  { key: 'r', name: '빨강', en: 'R', tint: '#d92d20' },
  { key: 'g', name: '초록', en: 'G', tint: '#1f9d3a' },
  { key: 'b', name: '파랑', en: 'B', tint: '#2563eb' },
];

export function colorTool() {
  const rgb = { ...START };
  let mode = 'bg';          // 이 색을 배경색(bg)으로 볼지 글자색(fg)으로 볼지

  /* ── 미리 보기 — tkinter 의 Label 하나처럼 ── */
  const label = h('div', { class: 'ct-label' }, '안녕하세요');
  const modeBtns = [['bg', '배경색 bg'], ['fg', '글자색 fg']].map(([m, t]) =>
    h('button', { class: 'ct-mode', type: 'button', onclick: () => { mode = m; paint(); } }, t));

  /* ── 색상 코드 크게 ── */
  const code = h('div', { class: 'ct-code', 'aria-live': 'polite' });
  const copyHex = h('button', { class: 'btn', type: 'button', onclick: () => copyText(toHex(rgb)) }, '📋 코드 복사');

  /* ── 고르는 길 ① 팔레트 ② 16진수 적기 ── */
  const picker = h('input', { type: 'color', class: 'ct-picker', 'aria-label': '팔레트에서 색 고르기' });
  picker.addEventListener('input', () => { const r = readHex(picker.value); if (r.ok) set(r.rgb, 'picker'); });
  const hexIn = h('input', { type: 'text', class: 'ct-hexin', spellcheck: 'false', autocomplete: 'off', maxlength: '9', 'aria-label': '16진수 색상 코드 적기' });
  const msg = h('div', { class: 'ct-msg' });
  hexIn.addEventListener('input', () => {
    const r = readHex(hexIn.value);
    if (r.ok) { set(r.rgb, 'hexin'); say(r.warn, r.warn ? 'warn' : ''); }
    else say(r.msg, 'bad');
  });
  hexIn.addEventListener('change', () => { if (readHex(hexIn.value).ok) hexIn.value = toHex(rgb); });

  /* ── 고르는 길 ③ 빛 세기 막대 ── */
  const rows = LIGHTS.map((L) => {
    const range = h('input', { type: 'range', min: '0', max: '255', step: '1', class: `ct-range ct-${L.key}`, 'aria-label': `${L.name} 빛의 세기 0~255` });
    range.addEventListener('input', () => { rgb[L.key] = clamp(range.value); paint('range'); say(''); });
    const dec = h('b', { class: 'ct-dec' });
    const hex = h('code', { class: 'ct-two', style: { borderColor: L.tint } });
    const how = h('span', { class: 'ct-how' });
    return { L, range, dec, hex, how, el: h('div', { class: 'ct-row' },
      h('span', { class: 'ct-light', style: { color: L.tint } }, `${L.name} ${L.en}`), range, dec, h('span', { class: 'ct-eq' }, '→'), hex, how) };
  });

  /* ── 이름으로는? · tkinter 코드 한 줄 ── */
  const nameLine = h('div', { class: 'ct-name' });
  const line = h('code', { class: 'ct-line' });
  const copyLine = h('button', { class: 'btn ghost sm', type: 'button', onclick: () => copyText(lineText()) }, '📋 이 줄 복사');
  const lineText = () => `Label(window, text="안녕하세요", ${mode}="${toHex(rgb)}")`;

  /* ── tkinter 색 이름 단추 ── */
  const chips = CHIPS.map((name) => {
    const hex = hexOfName(name);
    return h('button', {
      class: 'ct-chip', type: 'button', title: `"${name}" = ${hex}`,
      onclick: () => { set(readHex(hex).rgb, 'chip'); say(`tkinter 색 이름 "${name}" 은 ${hex} 입니다.${name === 'green' ? ' 밝은 초록 #00FF00 은 "lime" 이에요.' : ''}`, 'info'); },
    }, h('i', { style: { background: hex } }), name);
  });

  function say(text, kind = '') {
    msg.className = `ct-msg ${kind}`;
    fill(msg, text || '');
  }

  function set(next, from) {
    rgb.r = clamp(next.r); rgb.g = clamp(next.g); rgb.b = clamp(next.b);
    paint(from);
  }

  /** 고른 색에 맞춰 모두 다시 칠한다. from — 학생이 지금 만지고 있는 칸은 덮어쓰지 않는다 */
  function paint(from = '') {
    const hex = toHex(rgb);
    const ink = textOn(rgb);
    if (mode === 'bg') { label.style.background = hex; label.style.color = ink; }
    else { label.style.background = '#FFFFFF'; label.style.color = hex; }
    modeBtns.forEach((b, i) => {
      const on = ['bg', 'fg'][i] === mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    fill(code, h('span', { class: 'ct-hash' }, '#'),
      ...LIGHTS.map((L) => h('span', { class: 'ct-part', style: { borderColor: L.tint } }, byteHex(rgb[L.key]))));

    if (from !== 'picker') picker.value = hex.toLowerCase();   // 브라우저 색 고르기 창은 소문자만 받는다
    if (from !== 'hexin') hexIn.value = hex;
    for (const R of rows) {
      const v = rgb[R.L.key];
      if (from !== 'range') R.range.value = String(v);
      const p = `${((v / 255) * 100).toFixed(1)}%`;   // 막대의 칠한 길이 = 빛의 세기
      R.range.style.background = `linear-gradient(to right, ${R.L.tint} 0 ${p}, #e3e7ee ${p} 100%)`;
      fill(R.dec, String(v));
      fill(R.hex, byteHex(v));
      fill(R.how, explainByte(byteHex(v)));
    }

    const same = namesOf(rgb);
    if (same.length) fill(nameLine, '이 색은 이름으로도 쓸 수 있어요 — ', ...same.flatMap((n, i) => [i ? ' · ' : '', h('code', {}, `"${n}"`)]));
    else {
      const near = nearestName(rgb);
      fill(nameLine, '똑같은 이름은 없어요. 가장 가까운 이름은 ', h('code', {}, `"${near.name}"`), ` (${near.hex}) 입니다. 이 색을 정확히 쓰려면 16진수로 주세요.`);
    }
    fill(line, lineText());
  }

  paint();

  return h('div', { class: 'addbox color-tool' },
    h('div', { class: 'add-tag' }, '➕ 이 앱에서 덧붙인 도구'),
    h('h4', {}, '🎨 색을 골라 색상 코드 알아보기'),
    h('p', { class: 'small' }, '팔레트에서 고르거나, 빛 세 가지의 막대를 움직이거나, 16진수를 직접 적어 보세요. 어느 쪽으로 바꿔도 나머지가 함께 바뀝니다.'),
    h('div', { class: 'ct-grid' },
      h('div', { class: 'ct-left' },
        h('div', { class: 'ct-preview' }, label),
        h('div', { class: 'ct-modes', role: 'group', 'aria-label': '미리 보기를 배경색으로 볼지 글자색으로 볼지' }, ...modeBtns),
        h('div', { class: 'ct-codebox' }, h('span', { class: 'small' }, '색상 코드'), code, copyHex)),
      h('div', { class: 'ct-right' },
        h('div', { class: 'ct-ways' },
          h('label', { class: 'ct-pickwrap' }, picker, h('span', {}, '팔레트에서 고르기')),
          h('label', { class: 'ct-hexwrap' }, h('span', {}, '16진수로 적기'), hexIn)),
        msg,
        ...rows.map((R) => R.el))),
    h('div', { class: 'ct-foot' },
      nameLine,
      h('div', { class: 'ct-linebox' }, h('span', { class: 'small' }, 'tkinter 코드로 쓰면'), line, copyLine),
      h('div', { class: 'ct-chips' }, h('span', { class: 'small' }, 'tkinter 의 색 이름은 어떤 16진수일까요? 눌러 보세요'), ...chips)));
}

/** 글을 클립보드로 — 안 되면 직접 골라 복사하라고 알린다 */
async function copyText(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      toast(`복사했어요 — ${text}`);
      return;
    }
  } catch (e) { /* 아래에서 알린다 */ }
  toast('이 브라우저에서는 복사가 막혀 있어요. 글자를 끌어서 직접 복사해 주세요.', 'warn');
}
