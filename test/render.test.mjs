/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  화면을 실제로 그려 본다 — 가짜 DOM 위에서 16절을 모두 그리고, 코드 칸마다 [▶ 실행] 을 눌러 본다.
 *  (화면 코드는 시험이 따로 부르지 않으면 문법만 맞고 실제로는 멈추는 결함이 숨는다)
 */
import { readFileSync } from 'node:fs';
import { 묶음, 확인, 참 } from './harness.mjs';
import { 가짜세상 } from '../tools/fake-dom.mjs';

const 세상 = 가짜세상();
for (const k of ['document', 'window', 'localStorage', 'Node', 'Element', 'Text']) globalThis[k] = 세상[k];
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
globalThis.Event = class { constructor(t) { this.type = t; } };

const book = JSON.parse(readFileSync(new URL('../src/data/notebook.json', import.meta.url), 'utf-8'));
const { renderSection, exampleFiles } = await import('../src/view/section.js');
const { beginScreen } = await import('../src/ui/dom.js');
const { store } = await import('../src/store.js');

/** 요소 나무에서 글자로 단추 찾기 */
const buttons = (root, text) => 세상.훑기(root).filter((e) => e.tagName === 'BUTTON' && e.textContent.includes(text));
const click = (b) => b.fire('click');

묶음('화면 그리기');
const hosts = {};
for (const sec of book.sections) {
  const host = hosts[sec.id] = document.createElement('div');
  let parts;
  try {
    parts = renderSection(sec, { book, go: () => {}, onProgress: () => {} });
  } catch (e) {
    참(`${sec.id}: 그리다 멈추지 않는다 — ${e.message}`, false);
    continue;
  }
  host.append(...parts);
  const cells = 세상.훑기(host).filter((e) => e.classList.contains('cell'));
  const wantCells = sec.blocks.filter((b) => b.t === 'code' || (b.t === 'quiz' && b.starter)).length;
  확인(`${sec.id}: 코드 칸 수`, cells.length, wantCells);
  // 코드 칸마다 실행해 본다 — 터미널이나 창이 생기고, 실행 기록이 남는다
  for (const run of buttons(host, '▶ 실행')) {
    try { click(run); } catch (e) { 참(`${sec.id}: 실행하다 멈추지 않는다 — ${e.message}`, false); }
  }
  const codeBlocks = sec.blocks.filter((b) => b.t === 'code');
  참(`${sec.id}: 실행한 칸이 모두 기록된다`, codeBlocks.every((b) => store.ran[b.cid]));
  if (sec.id === 's4') {
    const text = host.textContent;
    참('4절: 섞으면 TclError 가 터미널에 보인다', text.includes('_tkinter.TclError: cannot use geometry manager grid'));
  }
  if (sec.id === 'quiz') {
    확인('확인 문제: 문항 18개', 세상.훑기(host).filter((e) => e.classList.contains('q')).length, 18);
    // 1번 ③ 을 고르면 맞힘
    const q1 = 세상.훑기(host).find((e) => e.id === 'q1');
    const picks = 세상.훑기(q1).filter((e) => e.classList.contains('pick'));
    click(picks[2]);
    참('1번 ③ 을 고르면 맞힘으로 남는다', store.quiz[1].ok === true);
    click(picks[0]);
    참('1번 ① 로 바꾸면 틀림', store.quiz[1].ok === false);
    // 2번 — 칸에 쓰고 [확인]
    const q2 = 세상.훑기(host).find((e) => e.id === 'q2');
    const inputs = 세상.훑기(q2).filter((e) => e.tagName === 'INPUT');
    inputs[0].value = 'Tk()'; inputs[1].value = 'mainloop()';
    click(buttons(q2, '확인')[0]);
    참('2번 Tk() · mainloop() → 맞힘', store.quiz[2].ok === true);
    // 정답 보기 · 힌트가 열린다
    click(buttons(q2, '힌트')[0]);
    click(buttons(q2, '정답 보기')[0]);
    참('2번 힌트와 정답이 보인다', q2.textContent.includes('세 줄') && q2.textContent.includes('mainloop()'));
  }
  if (sec.id === 'end') {
    const rows = 세상.훑기(host).filter((e) => e.classList.contains('check-row'));
    click(rows[0]);
    참('체크리스트를 누르면 표시가 남는다', store.checks[0] === true && rows[0].classList.contains('on'));
  }
}

// 가짜 창은 잠깐 뒤(다음 그리기 때)에 그려진다 — 기다렸다가 창이 정말 바탕 화면에 놓였는지 본다
await new Promise((r) => setTimeout(r, 1100));   // 오류로 멈춘 칸의 창은 0.9초 동안 번쩍했다가 사라진다
묶음('가짜 창');
const wins = (id) => 세상.훑기(hosts[id]).filter((e) => e.classList.contains('tkw'));
참('2절: 창 하나가 바탕 화면에 뜬다', wins('s2').length === 1);
참('2절: 창 제목은 「나의 첫 프로그램」', wins('s2')[0] && wins('s2')[0].textContent.includes('나의 첫 프로그램'));
참('6절: 다섯 단계 창이 모두 뜬다', wins('s6').length === 5);
참('4절: 섞으면 오류 칸은 창이 뜨지 않는다 (세 칸만)', wins('s4').length === 3);

// 2026-12-02 사용자 발견 — 가운데 단추를 눌러도 <Button-1> 함수가 불렸다(브라우저 단추 번호를 Tk 번호로 잘못 옮김)
묶음('마우스 단추 — <Button-1> 은 왼쪽 단추에만');
const { tkButton } = await import('../src/ui/window.js');
확인('브라우저 단추 번호 → Tk 단추 번호 (왼쪽 · 가운데 · 오른쪽 · 덧단추 둘)', [0, 1, 2, 3, 4].map(tkButton), ['1', '2', '3', null, null]);
const mcell = 세상.훑기(hosts.s10).find((e) => e.classList.contains('cell') && e.textContent.includes('23_마우스_bind.py'));
const client = mcell && 세상.훑기(mcell).find((e) => e.classList.contains('tkw-client'));
const frameEl = client && 세상.훑기(client).find((e) => e.classList.contains('tkx') && e._ref && e._ref() && e._ref().kind === 'Frame');
참('10절 23_마우스_bind 의 가짜 창과 프레임을 찾았다', !!frameEl);
if (frameEl) {
  const out = () => 세상.훑기(mcell).find((e) => e.classList.contains('cell-out'));
  const said = () => ((out() ? out().textContent : '').match(/에서 눌렸습니다/g) || []).length;
  const press = (button) => {
    const ev = { button, target: frameEl, clientX: 45, clientY: 60, pointerId: 1, preventDefault() {} };
    client.fire('pointerdown', ev);
    client.fire('pointerup', ev);
  };
  const n0 = said();
  press(1);
  확인('가운데 단추(휠)로 누르면 아무것도 찍히지 않는다', said(), n0);
  press(2);
  확인('오른쪽 단추로 눌러도 찍히지 않는다', said(), n0);
  press(0);
  확인('왼쪽 단추로 누르면 한 줄 찍힌다', said(), n0 + 1);
  참('찍힌 좌표는 누른 자리 (45/1.5, 60/1.5) = 30 40', /30 40 에서 눌렸습니다/.test(out().textContent));
}
beginScreen();

묶음('예제 모두 받기');
const files = exampleFiles(book);
확인('예제 파일 30개 (노트북의 %%writefile 칸 29 + 이 앱이 덧붙인 리스트박스 고르기 1)', files.length, 30);
참('덧붙인 예제도 zip 에 담긴다', files.some((f) => f.name === '19-2_리스트박스_고르기.py'));
const s8host = hosts.s8;
const lbBox = 세상.훑기(s8host).find((e) => e.classList && e.classList.contains('add-code'));
참('8절의 덧붙인 예제 칸에 「이 앱에서 덧붙인 예제」 표시', !!lbBox && /덧붙인 예제/.test(lbBox.textContent));
참('파일 이름이 모두 .py', files.every((f) => /\.py$/.test(f.name)));
