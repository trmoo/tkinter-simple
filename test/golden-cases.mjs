/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  진짜 tkinter 와 견줄 사례 목록. tools/golden.py 가 이 목록을 진짜 파이썬으로 돌려 test/golden.json 을 만든다.
 *    ① 노트북의 tkinter 코드 칸 전부 (창이 뜬 모습)
 *    ② 그 가운데 단추를 누르고 글자를 치는 예제는 그 동작까지 (누른 뒤의 모습 · 찍힌 글자 · 오류)
 *    ③ 확인 문제 16~18번의 모범 답안
 *  동작(actions) — invoke(단추 누르기) · type(입력 칸에 쓰기) · event(마우스·키 이벤트) · select(목록 고르기)
 *  path 는 진짜 tkinter 의 위젯 이름이다(.!button2 처럼 만든 차례로 붙는다).
 */
import { readFileSync } from 'node:fs';

const book = JSON.parse(readFileSync(new URL('../src/data/notebook.json', import.meta.url), 'utf-8'));

/** 파일 이름 → 동작 */
const ACTIONS = {
  '08_버튼_이벤트.py': [{ do: 'invoke', path: '.!button' }],
  '09_입력칸_읽기.py': [{ do: 'type', path: '.!entry', text: '17' }, { do: 'invoke', path: '.!button' }],
  '12_온도_3단계.py': [{ do: 'invoke', path: '.!button' }, { do: 'invoke', path: '.!button' }],
  '13_온도_4단계.py': [{ do: 'type', path: '.!entry', text: '212' }, { do: 'invoke', path: '.!button' },
    { do: 'type', path: '.!entry', text: '98.6' }, { do: 'invoke', path: '.!button' }],
  '14_온도_5단계.py': [{ do: 'type', path: '.!entry', text: '77' }, { do: 'invoke', path: '.!button' }],
  '17_라디오버튼.py': [{ do: 'invoke', path: '.!radiobutton2' }, { do: 'invoke', path: '.!button' }],
  '18_체크버튼.py': [{ do: 'invoke', path: '.!checkbutton-1' }],
  '23_마우스_bind.py': [{ do: 'event', path: '.!frame', seq: '<Button-1>', opts: { x: 30, y: 40 } }],
  '24_bind_오류찾기.py': [{ do: 'event', path: '.!frame', seq: '<Button-1>', opts: { x: 10, y: 10 } }],
  '25_그림판.py': [{ do: 'event', path: '.!canvas', seq: '<B1-Motion>', opts: { x: 50, y: 60 } }, { do: 'invoke', path: '.!button' },
    { do: 'event', path: '.!canvas', seq: '<B1-Motion>', opts: { x: 80, y: 90 } }],
  '26_키보드_이동.py': [{ do: 'event', path: '.!canvas', seq: '<KeyPress-Right>', focus: true },
    { do: 'event', path: '.!canvas', seq: '<KeyPress-Right>', focus: true }, { do: 'event', path: '.!canvas', seq: '<KeyPress-Left>', focus: true }],
  '27_클래스_계수기.py': [{ do: 'invoke', path: '.!button' }, { do: 'invoke', path: '.!button' }, { do: 'invoke', path: '.!button2' }, { do: 'invoke', path: '.!button' }],
  // 계산기 — 단추는 만든 차례대로 .!button(7) … : 7 + 8 = → 15, 그다음 C
  '29_계산기.py': [{ do: 'invoke', path: '.!button' }, { do: 'invoke', path: '.!button19' }, { do: 'invoke', path: '.!button2' },
    { do: 'invoke', path: '.!button18' }],
  // 이 앱이 덧붙인 예제 — 「C」(1번 줄)를 고르고 [고르기]
  '19-2_리스트박스_고르기.py': [{ do: 'select', path: '.!listbox', index: 1 }, { do: 'invoke', path: '.!button' }],
};

/** 덧붙인 리스트박스 예제의 다른 갈래 — 안 고르고 누르기 · 「직접 해 보기」 2번(확인 세 줄을 지우면 IndexError) */
function listboxExtras() {
  const lb = book.sections.flatMap((s) => s.blocks).find((b) => b.cid === 'x-lb');
  if (!lb) return [];
  const noCheck = lb.s.replace(/ {4}if not sel:.*\n.*\n {8}return\n/, '');
  if (noCheck === lb.s) throw new Error('리스트박스 예제에서 「if not sel:」 세 줄을 찾지 못했습니다');
  return [
    { name: '19-2 리스트박스 — 안 고르고 누름', src: lb.s, actions: [{ do: 'invoke', path: '.!button' }] },
    { name: '19-2 리스트박스 — Swift 고름', src: lb.s, actions: [{ do: 'select', path: '.!listbox', index: 3 }, { do: 'invoke', path: '.!button' }] },
    { name: '19-2 리스트박스 — 확인 세 줄을 지우고 안 고르고 누름', src: noCheck, actions: [{ do: 'invoke', path: '.!button' }] },
  ];
}

/** 확인 문제 모범 답안의 동작 */
const SOLUTION_ACTIONS = {
  16: [{ do: 'type', path: '.!entry', text: '홍길동' }, { do: 'invoke', path: '.!button' }],
  17: [],
  18: [{ do: 'invoke', path: '.!button' }, { do: 'invoke', path: '.!button' }, { do: 'invoke', path: '.!button' }, { do: 'invoke', path: '.!button2' }],
};

export async function cases() {
  const { QUIZ } = await import('../src/data/quiz.js');
  const out = [];
  for (const s of book.sections) {
    for (const b of s.blocks) {
      if (b.t === 'code' && b.mode === 'tk') {
        out.push({ name: b.file || b.cid, src: b.s, actions: ACTIONS[b.file] || [] });
      }
    }
  }
  out.push(...listboxExtras());
  // <Button-1> 은 왼쪽 단추에만 — 가운데(2) · 오른쪽(3) 단추로 누르면 아무것도 찍히지 않아야 한다 (2026-12-02 사용자 발견)
  const bind = book.sections.flatMap((s) => s.blocks).find((b) => b.file === '23_마우스_bind.py');
  for (const [n, what] of [['2', '가운데'], ['3', '오른쪽']]) {
    out.push({ name: `23 마우스 bind — ${what} 단추`, src: bind.s, actions: [{ do: 'event', path: '.!frame', seq: `<Button-${n}>`, opts: { x: 30, y: 40 } }] });
  }
  for (const [no, actions] of Object.entries(SOLUTION_ACTIONS)) {
    out.push({ name: `확인 문제 ${no}번 모범 답안`, src: QUIZ[no].solution, actions });
  }
  return out;
}

if (process.argv.includes('--dump')) process.stdout.write(JSON.stringify(await cases()));
