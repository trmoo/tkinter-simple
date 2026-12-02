/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  7절에 덧붙인 「16진수 색」 설명과 🎨 색 고르기 도구를 시험한다.
 *    ① 16진수 셈(lib/hexcolor.js)   ② 설명 글에 적은 숫자가 셈과 맞는가
 *    ③ 설명 글이 말하는 tkinter 의 동작이 엔진에서도 그런가   ④ 도구를 가짜 DOM 위에서 실제로 만져 본다
 */
import { readFileSync } from 'node:fs';
import { 묶음, 확인, 참 } from './harness.mjs';
import { byteHex, toHex, explainByte, readHex, textOn, hexOfName, namesOf, nearestName } from '../src/lib/hexcolor.js';
import { launch } from '../src/tk/scenario.js';
import { 가짜세상 } from '../tools/fake-dom.mjs';

묶음('16진수 색 셈');
확인('255 → FF', byteHex(255), 'FF');
확인('136 → 88', byteHex(136), '88');
확인('0 → 00', byteHex(0), '00');
확인('10 → 0A (한 자리여도 두 자리로)', byteHex(10), '0A');
확인('범위 밖은 끝값으로', [byteHex(300), byteHex(-4), byteHex('abc')], ['FF', '00', '00']);
let 왕복 = true;
for (let n = 0; n < 256; n++) if (parseInt(byteHex(n), 16) !== n || explainByte(byteHex(n)).split('= ')[1] !== String(n)) 왕복 = false;
참('0~255 모두 16진수로 갔다가 그대로 돌아오고, 읽는 셈도 그 수가 된다', 왕복);
확인('{255, 136, 0} → #FF8800', toHex({ r: 255, g: 136, b: 0 }), '#FF8800');
확인('FF 읽는 셈', explainByte('FF'), 'F(15) × 16 + F(15) = 255');
확인('88 읽는 셈', explainByte('88'), '8 × 16 + 8 = 136');
확인('소문자도 읽는다', explainByte('a0'), 'A(10) × 16 + 0 = 160');

묶음('학생이 적은 16진수 읽기');
확인('#FF8800', readHex('#FF8800').rgb, { r: 255, g: 136, b: 0 });
확인('소문자 #ff8800 도 같은 색', readHex('#ff8800').hex, '#FF8800');
참('#FF8800 은 경고 없음', readHex('#FF8800').warn === null);
const 샵없음 = readHex('FF8800');
참('# 을 빠뜨리면 — 색은 읽되 tkinter 에서는 오류라고 경고한다', 샵없음.ok && /#/.test(샵없음.warn) && /unknown color name/.test(샵없음.warn));
const 짧음 = readHex('#FF88');
참('네 자리 → 여섯 자리가 와야 한다며 지금 자릿수를 알려 준다', !짧음.ok && /4자리/.test(짧음.msg));
const 글자 = readHex('#GG0000');
참('G 는 16진수 숫자가 아니다', !글자.ok && /「G」/.test(글자.msg));
참('빈칸 → 무엇을 적을지 알려 준다', !readHex('').ok && /#FF8800/.test(readHex('').msg));

묶음('tkinter 색 이름 (진짜 Tk 8.6 에서 잰 값)');
확인('green 은 #008000', hexOfName('green'), '#008000');
확인('lime 이 #00FF00', hexOfName('lime'), '#00FF00');
확인('orange', hexOfName('orange'), '#FFA500');
확인('없는 이름', hexOfName('ppink'), null);
참('#00FFFF 는 aqua · cyan 두 이름', ['aqua', 'cyan'].every((n) => namesOf({ r: 0, g: 255, b: 255 }).includes(n)));
확인('#FF8800 과 똑같은 이름은 없다', namesOf({ r: 255, g: 136, b: 0 }), []);
const 가까움 = nearestName({ r: 255, g: 136, b: 0 });
참(`#FF8800 에 가장 가까운 이름(${가까움.name})은 번호 없는 영어 낱말`, /^[a-z]+$/.test(가까움.name) && 가까움.d > 0);
확인('정확히 같은 색이면 거리가 0', nearestName({ r: 0, g: 128, b: 0 }).d, 0);
확인('밝은 색 위 글자는 검정 · 어두운 색 위 글자는 흰색', [textOn({ r: 255, g: 255, b: 0 }), textOn({ r: 0, g: 0, b: 128 })], ['#000000', '#FFFFFF']);

묶음('설명 글(7절)에 적은 숫자');
const book = JSON.parse(readFileSync(new URL('../src/data/notebook.json', import.meta.url), 'utf-8'));
const s7 = book.sections.find((s) => s.id === 's7');
const note = s7.blocks.find((b) => b.cid === 'x-hex');
참('7절에 16진수 설명이 덧붙어 있고 「덧붙인 것」 표시가 있다', !!note && note.add === true);
const order = s7.blocks.map((b) => b.cid);
확인('차례 — 노트북 글(16진수 문장까지) → 설명 → 색 고르기 도구 → 노트북 글 나머지 → 예제',
  order.slice(0, 5), ['c043', 'x-hex', 'x-color', 'c043b', 'c044']);
참('노트북 글은 「16진수로 줄 수 있습니다.」 에서 끊긴다', /16진수\*\*로 줄 수 있습니다\.$/.test(s7.blocks[0].s));
const rows = [...note.s.matchAll(/^\| `(#[0-9A-F]{6})` \| (\d+) · (\d+) · (\d+) \|/gm)];
확인('색 표의 줄 수', rows.length, 7);
for (const [, hex, r, g, b] of rows) 확인(`표의 ${hex} = ${r} · ${g} · ${b}`, readHex(hex).rgb, { r: +r, g: +g, b: +b });
const sums = [...note.s.matchAll(/^([0-9A-F]{2}) = +(\d+) × 16 \+ +(\d+) = +(\d+)/gm)];
확인('「두 자리 읽기」 셈 줄 수', sums.length, 3);
for (const [, two, a, b, n] of sums) {
  확인(`${two} = ${a} × 16 + ${b} = ${n} — 셈이 맞다`, +a * 16 + +b, +n);
  확인(`${two} 를 16진수로 읽으면 ${n}`, parseInt(two, 16), +n);
}
참('「#FF8800」 덩이 표: FF 255 · 88 136 · 00 0', /빨강 빛 \*\*255\*\*/.test(note.s) && /초록 빛 \*\*136\*\*/.test(note.s) && /파랑 빛 \*\*0\*\*/.test(note.s));
참('green 이 #008000 이라는 말이 진짜 Tk 값과 맞다', note.s.includes('`#008000`') && hexOfName('green') === '#008000');

묶음('설명 글이 말하는 tkinter 동작 — 엔진에서도 그런가');
const 앞 = 'from tkinter import *\nwindow = Tk()\n';
const 샵 = launch(앞 + 'Label(window, text="안녕", bg="FF8800").pack()\nwindow.mainloop()\n');
참('bg="FF8800" (# 없음) → TclError: unknown color name "FF8800"', !샵.ok && /TclError: unknown color name "FF8800"/.test(샵.p.error && 샵.p.error.last));
for (const c of ['#FF8800', '#ff8800']) {
  const r = launch(앞 + `Label(window, text="안녕", bg="${c}").pack()\nwindow.mainloop()\n`);
  참(`bg="${c}" 는 오류 없이 창이 뜬다`, r.ok);
}

/* ── ④ 도구를 실제로 만져 본다 ── */
묶음('🎨 색 고르기 도구 (가짜 DOM)');
const 세상 = 가짜세상();
for (const k of ['document', 'window', 'Node', 'Element', 'Text']) globalThis[k] = 세상[k];
const { colorTool } = await import('../src/view/color.js');
const tool = colorTool();
const all = () => 세상.훑기(tool);
const one = (cls) => all().find((e) => e.classList.contains(cls));
const code = () => one('ct-code').textContent;
const ranges = all().filter((e) => e.classList.contains('ct-range'));
const hexIn = one('ct-hexin');
const picker = one('ct-picker');
const msg = one('ct-msg');
const line = () => one('ct-line').textContent;

확인('처음 색은 노트북 글의 #FF8800', code(), '#FF8800');
확인('막대 셋의 값', ranges.map((r) => r.value), ['255', '136', '0']);
확인('16진수 칸', hexIn.value, '#FF8800');
확인('팔레트(브라우저 색 고르기 창은 소문자만 받는다)', picker.value, '#ff8800');
참('읽는 셈이 막대마다 보인다', all().filter((e) => e.classList.contains('ct-how')).map((e) => e.textContent).join(' | ') === 'F(15) × 16 + F(15) = 255 | 8 × 16 + 8 = 136 | 0 × 16 + 0 = 0');
확인('tkinter 코드 한 줄', line(), 'Label(window, text="안녕하세요", bg="#FF8800")');
참('똑같은 이름이 없으면 가장 가까운 이름을 어림으로 알려 준다', /가장 가까운 이름/.test(one('ct-name').textContent));

ranges[2].value = '255'; ranges[2].fire('input');
확인('파랑 막대를 끝까지 → #FF88FF', code(), '#FF88FF');
확인('16진수 칸도 함께 바뀐다', hexIn.value, '#FF88FF');
확인('팔레트도 함께', picker.value, '#ff88ff');

hexIn.value = '#00ffff'; hexIn.fire('input');
확인('16진수를 적으면 → 코드', code(), '#00FFFF');
확인('막대도 따라온다', ranges.map((r) => r.value), ['0', '255', '255']);
참('이름으로 쓸 수 있으면 그 이름을 알려 준다(aqua · cyan)', /aqua/.test(one('ct-name').textContent) && /cyan/.test(one('ct-name').textContent));
hexIn.fire('change');
확인('칸을 떠나면 대문자로 가지런히', hexIn.value, '#00FFFF');

hexIn.value = 'FF8800'; hexIn.fire('input');
참('# 없이 적으면 — 색은 바꾸되 노란 경고', code() === '#FF8800' && /warn/.test(msg.className) && /#/.test(msg.textContent));
hexIn.value = '#FF88'; hexIn.fire('input');
참('네 자리 → 빨간 안내, 색은 그대로', code() === '#FF8800' && /bad/.test(msg.className) && /4자리/.test(msg.textContent));

picker.value = '#123456'; picker.fire('input');
확인('팔레트에서 고르면 → 코드', code(), '#123456');
확인('막대', ranges.map((r) => r.value), ['18', '52', '86']);

const chip = (name) => all().find((e) => e.tagName === 'BUTTON' && e.classList.contains('ct-chip') && e.textContent === name);
chip('green').fire('click');
확인('「green」 단추 → #008000', code(), '#008000');
참('green 을 누르면 밝은 초록은 lime 이라고 알려 준다', /lime/.test(msg.textContent) && /#008000/.test(msg.textContent));
chip('white').fire('click');
확인('「white」 → #FFFFFF', code(), '#FFFFFF');
참('흰 배경의 미리 보기 글자는 검정', one('ct-label').style.color === '#000000' && one('ct-label').style.background === '#FFFFFF');

const fgBtn = all().find((e) => e.classList.contains('ct-mode') && e.textContent.includes('fg'));
chip('red').fire('click');
fgBtn.fire('click');
확인('글자색 fg 로 보기 → 코드 줄도 fg', line(), 'Label(window, text="안녕하세요", fg="#FF0000")');
참('fg 단추가 눌린 상태', fgBtn.getAttribute('aria-pressed') === 'true');
참('미리 보기 글자가 그 색', one('ct-label').style.color === '#FF0000');
참('모든 tkinter 색 이름 단추가 실제 Tk 색이다', all().filter((e) => e.classList.contains('ct-chip')).every((b) => hexOfName(b.textContent)));
const 덧붙임 = 세상.훑기(tool).find((e) => e.classList.contains('add-tag'));
참('도구에 「이 앱에서 덧붙인 도구」 표시', !!덧붙임 && /덧붙인/.test(덧붙임.textContent));

묶음('글 꾸밈 — 굵은 코드');
const { inline } = await import('../src/ui/md.js');
const 굵은코드 = inline('값은 **`get()`** 으로 꺼냅니다');
참('「**`get()`**」 → 굵게 안에 코드 (별표·백틱이 글자로 남지 않는다)',
  굵은코드[1].tagName === 'STRONG' && 굵은코드[1].childNodes[0].tagName === 'CODE' && 굵은코드[1].textContent === 'get()');
확인('굵게 · 코드는 전처럼', inline('**굵게** 와 `코드`').map((x) => x.tagName || 'TEXT'), ['STRONG', 'TEXT', 'CODE']);
let 남은기호 = [];
for (const s of book.sections) for (const b of s.blocks) {
  if (b.t !== 'md') continue;
  for (const l of b.s.split('\n')) {
    if (/^\s*```/.test(l)) continue;
    const 글 = inline(l).map((x) => (typeof x === 'string' ? x : '')).join('');
    if (/\*\*/.test(글)) 남은기호.push(`${b.cid}: ${l.slice(0, 50)}`);
  }
}
확인('설명 글 어디에도 「**」 가 글자 그대로 남지 않는다', 남은기호, []);
