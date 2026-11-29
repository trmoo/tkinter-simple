/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  확인 문제 채점 — 맞는 답은 맞고, 흔한 틀린 답은 틀리고, 틀린 까닭을 알맞게 짚는가.
 *  16~18번 자동 검사 — 모범 답안은 통과하고, 흔한 실수는 그 실수를 짚으며 떨어지는가.
 */
import { readFileSync } from 'node:fs';
import { 묶음, 확인, 참 } from './harness.mjs';
import { QUIZ, gradeField } from '../src/data/quiz.js';
import { CHECKS } from '../src/data/checks.js';

const book = JSON.parse(readFileSync(new URL('../src/data/notebook.json', import.meta.url), 'utf-8'));
const starter = (no) => book.sections.find((s) => s.id === 'quiz').blocks.find((b) => b.no === no).starter;

/** n번 문항 k번째 칸에 value 를 적었을 때 */
const g = (no, k, value) => gradeField(QUIZ[no].fields[k], value);

묶음('빈칸 채점 — 모범 답은 언제나 맞다');
for (const [no, q] of Object.entries(QUIZ)) {
  if (q.kind !== 'fill') continue;
  q.fields.forEach((f, k) => 참(`${no}번 ${f.label}: 「${f.ans}」`, gradeField(f, f.ans).ok === true));
}

묶음('빈칸 채점 — 맞는 다른 모양');
const right = [
  [2, 0, 'Tk( )'], [2, 1, 'window.mainloop()'], [2, 1, 'mainloop( )'],
  [3, 0, 'pack 을 안 했다'], [3, 1, 'label.pack()'], [3, 1, 'label.grid(row=0, column=0) 을 넣는다'],
  [5, 0, 'row = 1, column = 0'], [5, 0, 'column=0, row=1'], [5, 0, 'row=1'],
  [6, 0, '괄호를 붙여서 프로그램이 시작될 때 바로 실행됐다'], [6, 1, 'command = process'], [6, 1, 'command=process 로 고친다'],
  [7, 0, "17 <class 'str'>"], [7, 0, '17 <class "str">'],
  [8, 1, '5 / 9 * (fahrenheit - 32)'], [8, 1, '(fahrenheit-32)/9*5'],
  [9, 0, '_tkinter.TclError'], [9, 1, '한 창에서 pack 이랑 grid 를 섞어서'],
  [10, 0, 'background'], [10, 1, 'fg'],
  [11, 0, 'choice'], [11, 1, '세 개가 같은 변수를 쓰기 때문'],
  [13, 0, ' 170 '], [13, 1, '110'],
  [14, 0, 'TypeError'], [14, 1, 'event 를 받는 매개변수가 없다'], [14, 2, 'def click(event):'], [14, 2, 'def click(e):'],
  [15, 0, '<Button-1>'], [15, 0, '<ButtonPress-1>'], [15, 1, '<B1-Motion>'], [15, 2, '<Return>'],
];
for (const [no, k, v] of right) 확인(`${no}번 「${v}」 → 맞음`, g(no, k, v).ok, true);

묶음('빈칸 채점 — 흔한 틀린 답과 그 까닭');
const wrong = [
  [2, 0, 'tk()', '대문자 T'], [2, 1, 'mainloop', '괄호'],
  [5, 0, 'row=2, column=0', '0부터'], [5, 0, 'row=1, column=1', '첫째 칸'],
  [6, 1, 'command=process()', '괄호를 지운'],
  [7, 0, "17 <class 'int'>", '자료형'],
  [8, 0, 'int', '소수'],
  [8, 1, 'fahrenheit - 32 * 5 / 9', '194.22'],
  [8, 1, '(fahrenheit - 32) * 5 // 9', '37.78'],          // 100 을 넣으면 소수를 버리는 식이 드러난다
  [8, 1, '(fahrenheit - 32) * 9 / 5', '100'],
  [8, 1, '(f - 32) * 5 / 9', 'fahrenheit'],
  [13, 0, '120', 'x + w'], [13, 1, '80', 'y + h'],
  [15, 0, 'Button-1', '꺾쇠'], [15, 1, '<Motion>', '누른 채로'], [15, 2, '<Enter>', 'Enter 가 아닙니다'],
];
for (const [no, k, v, why] of wrong) {
  const r = g(no, k, v);
  확인(`${no}번 「${v}」 → 틀림`, r.ok, false);
  참(`${no}번 「${v}」 → 까닭에 「${why}」`, r.msg.includes(why));
}
확인('빈 칸은 채점하지 않는다', g(2, 0, '   ').ok, null);
확인('10번 「green」 은 옵션 이름이 아니다', g(10, 0, 'green').ok, false);
확인('9번 오류 이름을 TypeError 로 쓰면 틀림', g(9, 0, 'TypeError').ok, false);
확인('8번 ㉡ 에 여러 줄 · import 를 쓰면 실행하지 않는다', g(8, 1, '__import__("os") or fahrenheit').ok, false);

/* ── 16~18번 자동 검사 ── */
const passes = (r) => r.length > 0 && r.every((x) => x.ok);
const says = (r, word) => r.filter((x) => !x.ok).map((x) => x.text).join(' / ').includes(word);
const swap = (src, a, b) => { if (!src.includes(a)) throw new Error(`시험 준비 — 「${a}」 를 찾지 못함`); return src.replace(a, b); };

묶음('16번 인사 — 자동 검사');
const S16 = QUIZ[16].solution;
참('모범 답안 통과', passes(CHECKS.greet(S16)));
참('노트북의 처음 코드(빈칸)는 통과하지 못한다', !passes(CHECKS.greet(starter(16))) && says(CHECKS.greet(starter(16)), '아직 창을 만들지 않았어요'));
참('command=greet() — 오류를 짚는다', says(CHECKS.greet(swap(S16, 'command=greet', 'command=greet()')), '오류'));
참('결과 라벨을 pack 하지 않음', says(CHECKS.greet(swap(S16, 'result.pack()\n', '')), 'pack'));
참('라벨 대신 print', says(CHECKS.greet(swap(S16, 'result["text"] = name + "님, 안녕하세요!"', 'print(name + "님, 안녕하세요!")')), '터미널'));
참('이름을 박아 둠 — 둘째 사람에서 들킨다', says(CHECKS.greet(swap(S16, 'name + "님, 안녕하세요!"', '"홍길동님, 안녕하세요!"')), 'entry.get'));
참('모양이 다름(쉼표 빠뜨림)', says(CHECKS.greet(swap(S16, '"님, 안녕하세요!"', '"님 안녕하세요!"')), '모양이 달라요'));
참('「인사」 단추가 없음', says(CHECKS.greet(swap(S16, 'text="인사"', 'text="확인"')), '인사'));
참('mainloop 빠뜨림', says(CHECKS.greet(swap(S16, 'window.mainloop()', '')), 'mainloop'));
참('띄어 쓴 「홍길동 님, 안녕하세요!」 는 봐준다', passes(CHECKS.greet(swap(S16, '"님, 안녕하세요!"', '" 님, 안녕하세요!"'))));

묶음('17번 캔버스 그림 — 자동 검사');
const S17 = QUIZ[17].solution;
참('모범 답안 통과', passes(CHECKS.drawing(S17)));
참('노트북의 처음 코드는 통과하지 못한다', !passes(CHECKS.drawing(starter(17))));
참('원을 중심·반지름으로 그림', says(CHECKS.drawing(swap(S17, 'create_oval(150, 100, 250, 200', 'create_oval(200, 150, 50, 50')), '감싸는 사각형'));
참('원을 너비·높이처럼 그림', says(CHECKS.drawing(swap(S17, 'create_oval(150, 100, 250, 200', 'create_oval(150, 100, 100, 100')), '(150, 100, 250, 200)'));
참('원 색을 빠뜨림', says(CHECKS.drawing(swap(S17, ', fill="red")', ')')), 'fill="red"'));
참('배경색을 빠뜨림', says(CHECKS.drawing(swap(S17, ', bg="yellow"', '')), 'bg="yellow"'));
참('글자를 원 위에 둠(y 를 수학처럼)', says(CHECKS.drawing(swap(S17, 'create_text(200, 230', 'create_text(200, 70')), '아래로 갈수록'));
참('캔버스 크기가 다름', says(CHECKS.drawing(swap(S17, 'width=400, height=300', 'width=300, height=400')), '400×300'));
참('#ffff00 · 「Yellow」 도 노랑으로 본다', passes(CHECKS.drawing(swap(S17, 'bg="yellow"', 'bg="#ffff00"'))) && passes(CHECKS.drawing(swap(S17, 'bg="yellow"', 'bg="Yellow"'))));
참('좌표를 거꾸로 써도(Tk 가 고쳐 둔다) 같은 원', passes(CHECKS.drawing(swap(S17, 'create_oval(150, 100, 250, 200', 'create_oval(250, 200, 150, 100'))));

묶음('18번 계수기 — 자동 검사');
const S18 = QUIZ[18].solution;
참('모범 답안 통과', passes(CHECKS.counter(S18)));
참('노트북의 처음 코드는 통과하지 못한다', !passes(CHECKS.counter(starter(18))));
참('plus 에서 global 빠뜨림 → UnboundLocalError', says(CHECKS.counter(swap(S18, 'def plus():\n    global count\n', 'def plus():\n')), 'global'));
참('reset 에서 global 빠뜨림 → 다음 +1 에서 들킨다', says(CHECKS.counter(swap(S18, 'def reset():\n    global count\n', 'def reset():\n')), '글자만 0'));
참('str( ) 없이 숫자를 그대로 넣어도 화면에는 3 이 보인다(tkinter 가 글자로 바꾼다)',
  passes(CHECKS.counter(swap(S18, 'label["text"] = str(count)', 'label["text"] = count'))));
참('11절 클래스 계수기도 통과', passes(CHECKS.counter(book.sections.find((s) => s.id === 's11').blocks.find((b) => b.t === 'code').s)));
