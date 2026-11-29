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
};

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
  for (const [no, actions] of Object.entries(SOLUTION_ACTIONS)) {
    out.push({ name: `확인 문제 ${no}번 모범 답안`, src: QUIZ[no].solution, actions });
  }
  return out;
}

if (process.argv.includes('--dump')) process.stdout.write(JSON.stringify(await cases()));
