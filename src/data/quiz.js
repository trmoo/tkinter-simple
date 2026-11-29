/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  확인 문제 18개의 정답 · 채점 · 힌트 · 해설.
 *  문항 글은 노트북에서 온다(notebook.json). 여기에는 「무엇을 맞다고 볼지」 만 적는다.
 *  해설은 교재(고등학교 정보 파이썬 프로그래밍 통합 교재) 13장 확인 문제 해설을 따랐다.
 *  ⚠ 4번 ④ 해설만 고쳤다 — 교재에는 「섞으면 멈춘다」 로 적혀 있지만 실제로는 그 줄에서 TclError 가 난다(4절에서 확인).
 *  ⚠ node 로 불러다 시험한다. DOM 을 만들지 말 것.
 */
import { runPython } from '../lib/pymini.js';

/* 칸의 종류
 *   code  코드 조각 — 빈칸을 모두 지우고 견준다 (Tk( ) = Tk())
 *   text  이유를 쓰는 칸 — 핵심 낱말이 들어 있으면 맞다고 본다 (모범 답을 꼭 함께 읽게 한다)
 *   expr  계산식 — 값을 넣어 진짜로 계산해 본다 (괄호를 빠뜨렸는지까지 가려진다) */

export const QUIZ = {
  1: {
    kind: 'choice', answer: 2,
    hint: { text: '「시작」 쪽의 「이 앱에서는 창이 바로 뜹니다」 를 다시 읽어 보세요.', see: 'start' },
    explain: ['코랩은 코드를 **구글 서버에서** 실행하므로 창이 뜰 곳이 없다.', 'tkinter 실습은 IDLE 이나 내 컴퓨터에 설치한 파이썬으로 해야 한다.'],
  },
  2: {
    kind: 'fill',
    fields: [
      { label: '㉠', kind: 'code', ans: 'Tk()', ok: [/^Tk\(\)$/], near: [[/^tk\(\)$/i, '대문자 T 로 시작합니다.'], [/^Tk$/, '괄호까지 써야 창이 만들어집니다.']] },
      { label: '㉡', kind: 'code', ans: 'mainloop()', ok: [/^(window\.)?mainloop\(\)$/], near: [[/mainloop$/, '괄호 ( ) 까지 써야 실행됩니다.']] },
    ],
    hint: { text: '모든 tkinter 프로그램이 시작하고 끝나는 「세 줄」 이 있었습니다.', see: 's2' },
    explain: ['`Tk()` 로 창을 만들고 `mainloop()` 로 창을 띄운 뒤 기다린다.', '`mainloop()` 를 빠뜨리면 창이 번쩍 나타났다 곧바로 사라진다.'],
  },
  3: {
    kind: 'fill',
    fields: [
      { label: '이유', kind: 'text', ans: '라벨을 만들기만 하고 화면에 놓지(배치하지) 않았다.', ok: [/pack|grid|place|배치|놓/] },
      { label: '고치는 방법', kind: 'code', ans: 'label.pack() 을 넣는다.', ok: [/label\.(pack|grid|place)\(/] },
    ],
    hint: { text: '위젯을 「만드는 것」 과 화면에 「놓는 것」 은 다른 일이었습니다.', see: 's3' },
    explain: ['위젯을 **만드는 것**과 화면에 **놓는 것**은 다른 일이다.', '`pack()`·`grid()`·`place()` 중 하나로 배치해야 보인다. 오류가 나지 않아 찾기 어려운 실수다.'],
  },
  4: {
    kind: 'choice', answer: 2,
    hint: { text: '세 가지 배치 관리자의 표를 다시 보세요.', see: 's4' },
    explain: [
      '① 표처럼 배치하는 것은 `grid()` 다. `pack()` 은 차곡차곡 쌓는다.',
      '② `row`·`column` 은 리스트의 인덱스처럼 **0부터** 센다.',
      '④ 같은 부모 안에서 섞으면 그 줄에서 바로 **`_tkinter.TclError`** 가 난다. 4절의 `07_섞으면_오류.py` 에서 확인할 수 있다.',
    ],
  },
  5: {
    kind: 'fill',
    fields: [
      { label: '빈칸', kind: 'code', ans: 'row=1, column=0', ok: [/^row=1,column=0$/, /^column=0,row=1$/, /^row=1$/],
        near: [[/row=2/, '행은 0부터 셉니다. 둘째 줄은 1번 행입니다.'], [/column=1/, '「나이」 글자는 첫째 칸(0번 열)에 있습니다.']] },
    ],
    hint: { text: '`row`(행) 와 `column`(열) 은 둘 다 0부터 셉니다.', see: 's4' },
    explain: ['「나이」는 두 번째 행의 첫 번째 열이다. 0부터 세므로 `row=1, column=0` 이다.', '`grid(row=1)` 만 써도 `column` 은 0이 기본값이라 같은 결과가 나온다.'],
  },
  6: {
    kind: 'fill',
    fields: [
      { label: '이유', kind: 'text', ans: '괄호를 붙여 프로그램이 시작될 때 함수가 곧바로 실행되고, 돌려준 값(None)이 command 에 들어갔다.',
        ok: [/괄호|\(\)|바로|곧바로|즉시|먼저|None|시작할때|시작될때|실행하는순간/] },
      { label: '고치는 방법', kind: 'code', ans: 'command=process', ok: [/command=process(?![(\w])/], near: [[/command=process\(/, '괄호를 지운 모양으로 써 보세요.']] },
    ],
    hint: { text: '`process` 와 `process()` 를 변수에 담아 본 5절의 코드 칸을 다시 실행해 보세요.', see: 's5' },
    explain: ['괄호를 붙이면 그 자리에서 함수가 실행되고, **돌려준 값(`None`)이 `command` 에 들어간다.**', '`command` 에는 「나중에 부를 함수의 이름」만 괄호 없이 준다.', 'tkinter 를 처음 쓸 때 가장 많이 하는 실수다.'],
  },
  7: {
    kind: 'fill',
    fields: [
      { label: '출력', kind: 'code', ans: "17 <class 'str'>", ok: [/^17<class'str'>$/, /^17<class"str">$/],
        near: [[/int/, 'get() 이 돌려주는 값의 자료형을 다시 생각해 보세요.'], [/^'17'/, 'print( ) 는 글자를 따옴표 없이 찍습니다.']] },
    ],
    hint: { text: '5장의 「`input()` 은 언제나 문자열」 과 같습니다. 5절의 `09_입력칸_읽기.py` 를 실행해 17 을 넣어 보세요.', see: 's5' },
    explain: ['`Entry.get()` 은 `input()` 과 마찬가지로 **언제나 문자열**을 돌려준다.', '계산에 쓰려면 `int()` 나 `float()` 로 바꿔야 한다. 5장에서 배운 규칙이 그대로 적용된다.'],
  },
  8: {
    kind: 'fill',
    fields: [
      { label: '㉠', kind: 'code', ans: 'float', ok: [/^float$/], near: [[/^int$/, 'int( ) 는 98.6 처럼 소수가 들어오면 오류가 납니다.']] },
      { label: '㉡', kind: 'expr', ans: '(fahrenheit - 32) * 5 / 9', name: 'fahrenheit', cases: [212, 50, 100, 98.6], want: (x) => (x - 32) * 5 / 9 },
    ],
    hint: { text: '6절 4단계의 `process()` 를 보세요. 괄호가 어디에 있어야 할까요?', see: 's6' },
    explain: ['`get()` 은 문자열을 주므로 `float()` 로 바꿔야 계산할 수 있다. 온도는 소수일 수 있으므로 `int()` 는 알맞지 않다.', '㉡ 의 괄호가 반드시 필요하다. 빼지 않으면 곱셈·나눗셈이 먼저 계산되어 값이 달라진다.'],
  },
  9: {
    kind: 'fill',
    fields: [
      { label: '오류 이름', kind: 'code', ans: 'TclError', ok: [/TclError/i] },
      { label: '이유', kind: 'text', ans: '같은 창(부모) 안에서 pack() 과 grid() 를 섞어 썼다.', ok: [/섞|(?=.*pack)(?=.*grid)|함께|같이|동시/i] },
    ],
    hint: { text: '4절 「한 창에 pack 과 grid 를 섞어 쓰면 안 됩니다」 의 코드를 실행해 오류 메시지를 읽어 보세요.', see: 's4' },
    explain: ['실제 오류 메시지는 `cannot use geometry manager grid inside . which already has slaves managed by pack` 이다.', '「이미 pack 이 관리하는 곳에는 grid 를 쓸 수 없다」는 뜻이다.', '**한 창에서는 한 가지 방식만** 쓴다. 굳이 섞어야 한다면 `Frame` 으로 영역을 나눈 뒤 프레임마다 다른 방식을 쓴다.'],
  },
  10: {
    kind: 'fill',
    fields: [
      { label: '첫째 빈칸 (배경)', kind: 'code', ans: 'bg', ok: [/^(bg|background)$/] },
      { label: '둘째 빈칸 (글자)', kind: 'code', ans: 'fg', ok: [/^(fg|foreground)$/] },
    ],
    hint: { text: '7절 「(1) 색」 의 표를 보세요. background · foreground 의 줄임말입니다.', see: 's7' },
    explain: ['`bg` 는 background(배경), `fg` 는 foreground(글자)의 줄임말이다.', '색은 `"green"` 처럼 이름으로 주거나 `"#00AA00"` 처럼 16진수로 줄 수 있다.'],
  },
  11: {
    kind: 'fill',
    fields: [
      { label: '빈칸 (세 곳 모두)', kind: 'code', ans: 'choice', ok: [/^choice$/] },
      { label: '이유', kind: 'text', ans: '세 단추가 같은 변수를 가리키므로 하나를 고르면 나머지는 저절로 풀린다.', ok: [/같은|하나의|한변수|공유|동일|choice/] },
    ],
    hint: { text: '8절 라디오 버튼 설명의 `variable=choice` 줄을 보세요.', see: 's8' },
    explain: ['라디오 버튼들이 **같은 변수**를 공유하면, 하나를 고를 때 그 변수의 값이 바뀌면서 나머지는 저절로 풀린다.', '반대로 체크 버튼은 **각각 다른 변수**를 써야 여러 개를 동시에 켤 수 있다.'],
  },
  12: {
    kind: 'choice', answer: 1,
    hint: { text: '9절 첫머리의 「캔버스 좌표는 수학 시간과 다릅니다」 를 보세요.', see: 's9' },
    explain: ['캔버스는 **왼쪽 위가 원점**이고 `y` 축이 아래로 향한다. 수학의 좌표평면과 위아래가 뒤집혀 있다.', '도형이 예상과 다른 곳에 그려지면 대개 이 때문이다.'],
  },
  13: {
    kind: 'fill',
    fields: [
      { label: '셋째 숫자 (오른쪽 아래 x)', kind: 'code', ans: '170', ok: [/^170$/], near: [[/^120$/, '너비가 아니라 오른쪽 아래 꼭짓점의 x 좌표입니다. x + w 를 계산해 보세요.']] },
      { label: '넷째 숫자 (오른쪽 아래 y)', kind: 'code', ans: '110', ok: [/^110$/], near: [[/^80$/, '높이가 아니라 오른쪽 아래 꼭짓점의 y 좌표입니다. y + h 를 계산해 보세요.']] },
    ],
    hint: { text: '9절 「좌표를 계산해 봅시다」 의 코드 칸을 실행해 보세요.', see: 's9' },
    explain: ['`create_rectangle` 은 너비·높이가 아니라 **두 꼭짓점**을 받는다.', '오른쪽 아래 = (50 + 120, 30 + 80) = (170, 110)', '`create_rectangle(50, 30, 120, 80)` 이라고 쓰면 전혀 다른 크기의 도형이 나온다. 흔한 실수다.'],
  },
  14: {
    kind: 'fill',
    fields: [
      { label: '오류 이름', kind: 'code', ans: 'TypeError', ok: [/TypeError/i] },
      { label: '이유', kind: 'text', ans: 'bind 로 연결한 함수에는 tkinter 가 event 를 넘겨 주는데, 받을 매개변수가 없다.', ok: [/event|매개변수|인수|인자|파라미터/i] },
      { label: '고치는 방법', kind: 'code', ans: 'def click(event):', ok: [/click\([A-Za-z_]\w*\)/] },
    ],
    hint: { text: '10절 「bind 로 연결하는 함수는 매개변수가 하나 더 필요합니다」 와 `24_bind_오류찾기.py` 를 보세요. 실행한 뒤 회색 상자를 눌러 보세요.', see: 's10' },
    explain: [
      'tkinter 가 「무슨 일이 일어났는지」를 담은 값을 자동으로 넘겨 주기 때문에 받을 자리가 있어야 한다.',
      '`command` 에 쓰는 함수는 매개변수가 없어도 되지만, `bind` 는 다르다.',
      '**이 오류는 창이 뜰 때가 아니라 회색 영역을 실제로 클릭했을 때** 나타난다. 창은 정상으로 뜨므로 「눌러도 아무 일이 없다」로만 보인다.',
    ],
  },
  15: {
    kind: 'fill',
    fields: [
      { label: '① 마우스 왼쪽 단추를 누를 때', kind: 'code', ans: '<Button-1>', ok: [/^<(Button-1|ButtonPress-1|1)>$/], near: [[/^(Button-1|ButtonPress-1)$/, '꺾쇠 < > 까지 써야 합니다.']] },
      { label: '② 왼쪽 단추를 누른 채로 움직일 때', kind: 'code', ans: '<B1-Motion>', ok: [/^<B1-Motion>$/], near: [[/^B1-Motion$/, '꺾쇠 < > 까지 써야 합니다.'], [/^<Motion>$/, '그냥 움직일 때가 아니라 「누른 채로」 움직일 때입니다.']] },
      { label: '③ 엔터 키를 누를 때', kind: 'code', ans: '<Return>', ok: [/^<(Return|KeyPress-Return)>$/], near: [[/^Return$/, '꺾쇠 < > 까지 써야 합니다.'], [/enter/i, 'tkinter 에서 엔터 키의 이름은 Enter 가 아닙니다. (<Enter> 는 마우스가 들어올 때)']] },
    ],
    hint: { text: '10절의 이벤트 이름 표를 보세요.', see: 's10' },
    explain: ['`Button-1` 은 왼쪽, `Button-3` 은 오른쪽 단추다.', '`B1-Motion` 의 `B1` 은 왼쪽 단추를 누른 상태라는 뜻이다. 그림판을 만들 때 쓴다.'],
  },
  16: {
    kind: 'code', check: 'greet',
    hint: { text: '`entry.get()` 으로 이름을 꺼내고, `result["text"] = …` 로 라벨 글자를 바꿉니다. 6절 온도 변환기와 같은 짜임입니다.', see: 's6' },
    explain: ['`command=greet` — 괄호를 붙이지 않는다.', '`result["text"] = ...` 로 라벨의 글자를 바꾼다. `Label` 을 새로 만들 필요가 없다.', '`result` 를 `greet()` 보다 뒤에서 만들어도 되는 이유는, `greet()` 이 **실제로 불리는 시점**이 `mainloop()` 이후이기 때문이다.'],
    solution: `from tkinter import *

def greet():
    name = entry.get()
    result["text"] = name + "님, 안녕하세요!"

window = Tk()
window.title("인사 프로그램")

Label(window, text="이름을 입력하세요:").pack()

entry = Entry(window)
entry.pack()

Button(window, text="인사", command=greet).pack()

result = Label(window, text="")
result.pack()

window.mainloop()
`,
  },
  17: {
    kind: 'code', check: 'drawing',
    hint: { text: '배경색은 `Canvas(window, width=400, height=300, bg=…)` 로 줍니다. 원은 `create_oval`, 글자는 `create_text` 입니다.', see: 's9' },
    explain: ['중심 (200, 150) 에서 반지름 50 을 빼고 더하면 (150, 100) 과 (250, 200) 이 나온다.', '`create_text` 의 좌표는 글자의 **중심**이다. 왼쪽 끝이 아니다.', '캔버스 배경색은 `Canvas(...)` 를 만들 때 `bg` 로 준다.'],
    solution: `from tkinter import *

window = Tk()
canvas = Canvas(window, width=400, height=300, bg="yellow")
canvas.pack()

canvas.create_oval(150, 100, 250, 200, fill="red")
canvas.create_text(200, 230, text="내가 그린 그림")

window.mainloop()
`,
  },
  18: {
    kind: 'code', check: 'counter',
    hint: { text: '11절의 `CounterApp` 을 그대로 쓰거나, 함수로 만든다면 두 함수 모두에 `global count` 가 필요합니다.', see: 's11' },
    explain: ['**`global count` 를 빠뜨리면** `count += 1` 에서 `UnboundLocalError` 가 난다. 함수 안에서 값을 넣으려 하면 파이썬이 지역 변수로 보기 때문이다.', '`label["text"]` 에는 문자열을 넣어야 하므로 `str(count)` 로 바꿨다.', '11절의 클래스 예제(`CounterApp`)처럼 만들면 `global` 없이 `self.count` 로 해결된다. 그쪽이 더 좋은 방법이다.'],
    solution: `from tkinter import *

def plus():
    global count
    count += 1
    label["text"] = str(count)

def reset():
    global count
    count = 0
    label["text"] = "0"

count = 0

window = Tk()
window.title("계수기")

label = Label(window, text="0", font="helvetica 40")
label.pack()

Button(window, text="＋1", command=plus).pack(side=LEFT)
Button(window, text="초기화", command=reset).pack(side=LEFT)

window.mainloop()
`,
  },
};

/** 견주기 전에 다듬기 — 빈칸을 모두 지운다 (코드 조각 · 한글 이유 모두) */
export const tidy = (s) => String(s ?? '').replace(/\s+/g, '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

/**
 * 칸 하나 채점 → { ok, msg }
 *   ok  true · false · null(아직 비어 있음)
 */
export function gradeField(f, value) {
  const v = tidy(value);
  if (!v) return { ok: null, msg: '' };
  if (f.kind === 'expr') return gradeExpr(f, String(value));
  if (f.ok.some((re) => re.test(v))) return { ok: true, msg: '' };
  const near = (f.near || []).find(([re]) => re.test(v));
  return { ok: false, msg: near ? near[1] : '' };
}

/** 계산식 칸 — 값을 넣어 진짜로 계산해 본다 */
function gradeExpr(f, value) {
  const e = value.trim();
  if (/[\n;]/.test(e) || /\b(import|open|eval|exec)\b/.test(e)) return { ok: false, msg: '계산식 한 줄만 써 주세요.' };
  if (!e.includes(f.name)) return { ok: false, msg: `식 안에 ${f.name} 가 있어야 합니다.` };
  // 100 을 넣어 보면 // (몫) 처럼 소수를 버리는 식이 드러난다 — 212 · 50 · 98.6 은 우연히 나누어떨어진다
  for (const x of f.cases) {
    const want = f.want(x);
    const r = runPython(`${f.name} = ${x}\nprint(repr(float(${e})))`);
    if (!r.ok) return { ok: false, msg: '파이썬이 계산하지 못하는 식이에요 — 괄호와 연산 기호를 확인해 보세요.' };
    const got = Number(r.lines[0]);
    if (!(Math.abs(got - want) < 1e-6)) {
      const r2 = (n) => Math.round(n * 100) / 100;
      return { ok: false, msg: `화씨 ${x}도를 넣으면 섭씨 ${r2(want)}도가 나와야 하는데, 이 식의 결과는 ${r2(got)} 입니다.` };
    }
  }
  return { ok: true, msg: '' };
}

/** 문항 하나의 정답 표시용 글 */
export function answerText(no) {
  const q = QUIZ[no];
  if (q.kind === 'choice') return '①②③④'[q.answer];
  if (q.kind === 'fill') return q.fields.map((f) => `${f.label}: ${f.ans}`).join('  /  ');
  return '';
}
