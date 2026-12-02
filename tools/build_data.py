# -*- coding: utf-8 -*-
# 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
"""
노트북(13장_tkinter_GUI.ipynb) → src/data/notebook.json

    python tools/build_data.py            (npm run data)

· 노트북의 글과 코드를 **그대로** 옮긴다. 「## 제목」 이 있는 글 칸에서 새 절이 시작된다.
· 코랩에서만 맞는 말(「코랩에서 확인해 봅시다」 · 내려받기 칸)만 아래 FIX 표대로 이 앱에 맞게 고친다.
  ⚠ 고칠 글을 노트북에서 찾지 못하면 멈춘다 — 노트북이 바뀌었다는 뜻이니 FIX 표를 함께 고칠 것.
· %%writefile 칸은 파일 이름을 떼어 두고, 코드는 앱에서 바로 실행한다.
· 확인 문제(### N번.)는 문항 덩이로 묶는다. 정답·채점은 src/data/quiz.js 가 맡는다.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
NOTEBOOK = os.environ.get('NOTEBOOK') or os.path.join(os.path.dirname(APP), 'pro_practice', 'colab', '13장_tkinter_GUI.ipynb')
OUT = os.path.join(APP, 'src', 'data', 'notebook.json')
sys.stdout.reconfigure(encoding='utf-8')

# ── 이 앱에 맞게 고칠 곳 — 칸 번호(0부터) → [(찾을 글, 바꿀 글), …] ─────────────────
START_NOTE = """### 이 앱에서는 창이 바로 뜹니다

코랩은 코드를 **구글 서버에서 실행하고 결과 글자만** 보내 주기 때문에 tkinter 창이 뜨지 않습니다.
그래서 노트북에서는 예제를 `.py` 파일로 저장해 IDLE 에서 실행했습니다.

이 앱에는 브라우저 안에서 도는 **가짜 tkinter** 가 들어 있습니다.
코드를 실행하면 오른쪽에 창이 바로 뜨고, 단추를 누르거나 글자를 치면 연결해 둔 함수가 실제로 불립니다.

| 하고 싶은 것 | 방법 |
|---|---|
| 코드 실행 | **▶ 실행** 단추 또는 `Ctrl + Enter` |
| 코드를 처음대로 | **↺ 되돌리기** |
| 진짜 창으로 보기 | **⬇ .py 받기** → IDLE 에서 열고 `F5` |
| 창 닫기 | 가짜 창 오른쪽 위의 **✕** |

> ⚠️ 가짜 창은 진짜 tkinter 와 같은 모습이 되도록 맞추었지만, 글꼴이나 몇 픽셀의 크기는 컴퓨터마다 다를 수 있습니다.
> 마지막 확인은 IDLE 에서 해 보세요."""

# ── 이 앱에서 덧붙이는 것 — 칸 번호 → (이 글 바로 뒤에, [덩이, …]) ─────────────────────
# 노트북에 없는 설명이므로 화면에 「이 앱에서 덧붙인 설명」 이라고 밝힌다(덩이마다 add: True).
# 2026-12-02 사용자 요청 — 「16진수로 색상 표현하는 것을 좀 더 설명하고, 색을 고르면 색상 코드가 나오게」
HEX_NOTE = """#### 16진수로 색을 나타내는 방법

화면의 색은 **빛의 세 가지 색** — 빨강(**R**ed) · 초록(**G**reen) · 파랑(**B**lue) — 을 섞어서 만듭니다.
세 빛의 세기를 각각 **0 ~ 255** 사이의 수로 정하면 색 하나가 정해집니다.

`"#FF8800"` 은 `#` 뒤에 **16진수 두 자리씩 세 덩이**를 붙인 것입니다.

| `#` | `FF` | `88` | `00` |
|---|---|---|---|
| 「16진수 색입니다」 표시 | 빨강 빛 **255** | 초록 빛 **136** | 파랑 빛 **0** |

빨강을 가득, 초록을 반쯤 섞고 파랑은 넣지 않았으니 **주황**이 됩니다.

#### 16진수 두 자리 읽기

16진수는 0 ~ 9 다음에 `A`(10) · `B`(11) · `C`(12) · `D`(13) · `E`(14) · `F`(15) 를 씁니다.
두 자리 수는 **(앞자리 × 16) + 뒷자리** 로 읽습니다.

```
FF = 15 × 16 + 15 = 255    ← 가장 센 빛
88 =  8 × 16 +  8 = 136
00 =  0 × 16 +  0 =   0    ← 빛이 없음
```

두 자리면 `00` ~ `FF`, 곧 0 ~ 255 를 모두 나타낼 수 있습니다. (2진수로 8비트 = 1바이트입니다)

| 16진수 | 빨강 · 초록 · 파랑 | 색 |
|---|---|---|
| `#FF0000` | 255 · 0 · 0 | 빨강 |
| `#00FF00` | 0 · 255 · 0 | 밝은 초록 |
| `#0000FF` | 0 · 0 · 255 | 파랑 |
| `#FFFF00` | 255 · 255 · 0 | 노랑 (빨강 빛 + 초록 빛) |
| `#FFFFFF` | 255 · 255 · 255 | 흰색 (세 빛을 모두 가득) |
| `#000000` | 0 · 0 · 0 | 검정 (빛이 하나도 없음) |
| `#808080` | 128 · 128 · 128 | 회색 (세 값이 같으면 회색) |

> 💡 물감은 섞을수록 어두워지지만 **빛은 섞을수록 밝아집니다.** 그래서 세 빛을 모두 `FF` 로 채우면 흰색이 됩니다.

> ⚠️ tkinter 의 `"green"` 은 `#00FF00` 이 아니라 `#008000` **(조금 어두운 초록)** 입니다. 밝은 초록을 원하면 `"lime"` 이나 `"#00FF00"` 을 쓰세요.
> 이름이 떠오르지 않는 색도 16진수로는 정확히 줄 수 있습니다.

> ⚠️ `#` 을 빠뜨리고 `bg="FF8800"` 이라고 쓰면 tkinter 가 색 **이름**으로 읽어 `TclError: unknown color name "FF8800"` 오류가 납니다.
> 대문자·소문자는 가리지 않습니다. `"#ff8800"` 도 같은 색입니다."""

# 2026-12-02 사용자 질문 — 「리스트박스는 뭘 골라서 변수에 저장해 놓고 기능을 수행하는 게 없어?」
# 노트북의 19_리스트박스 는 목록을 채우기만 한다. 고른 것을 꺼내(curselection → get) 변수에 담아 쓰는 예제를 덧붙인다.
LB_NOTE = """#### 고른 것을 꺼내 쓰기

목록에서 **무엇을 골랐는지**는 두 걸음으로 꺼냅니다.

| 메서드 | 돌려주는 것 | 예 |
|---|---|---|
| `lb.curselection()` | 고른 줄의 **번호**들 (튜플) | `(1,)` — 아무것도 안 골랐으면 빈 튜플 `()` |
| `lb.get(번호)` | 그 줄의 **글자** | `lb.get(1)` → `"C"` |

줄 번호는 리스트처럼 **0부터** 셉니다. 꺼낸 글자를 **변수에 담아 두면** 그 뒤로는 보통 문자열처럼 마음대로 쓸 수 있습니다.

아래 예제는 고른 언어를 `lang` 변수에 담은 뒤, **10장의 딕셔너리**에서 그 언어의 설명을 찾아 라벨에 보여 줍니다.
목록에서 하나를 누르고 **[고르기]** 를 눌러 보세요."""

LB_CODE = '''from tkinter import *

info = {"Python": "배우기 쉽고 쓰임새가 넓은 언어",
        "C": "빠르고 컴퓨터 하드웨어에 가까운 언어",
        "Java": "여러 운영체제에서 같은 프로그램이 도는 언어",
        "Swift": "아이폰 앱을 만드는 언어"}

def choose():
    sel = lb.curselection()      # 고른 줄의 번호들 — 예: (1,)
    if not sel:                  # 아무것도 안 골랐으면 빈 튜플 ()
        result.config(text="먼저 목록에서 하나를 누르세요")
        return
    lang = lb.get(sel[0])        # 그 줄의 글자를 변수에 담는다 — 예: "C"
    result.config(text=lang + " : " + info[lang])

window = Tk()
lb = Listbox(window, height=4)
lb.pack()
for name in ["Python", "C", "Java", "Swift"]:
    lb.insert(END, name)
Button(window, text="고르기", command=choose).pack()
result = Label(window, text="목록에서 하나를 누르고 [고르기]")
result.pack()
window.mainloop()
'''

LB_TRY = """> ✏️ **직접 해 보기**
> 1. `info` 딕셔너리와 `for` 줄의 목록에 언어를 하나 더 넣어 보세요. (두 곳에 **같은 이름**으로!)
> 2. `if not sel:` 부터 `return` 까지 세 줄을 지우고, **아무것도 고르지 않은 채** [고르기] 를 눌러 보세요.
>    빈 튜플 `()` 에서 `sel[0]` 을 꺼내려 해 터미널에 `IndexError` 가 쌓입니다. 그래서 먼저 확인하는 것입니다.

> 📌 단추 없이 **누르자마자** 바뀌게 하려면 `lb.bind("<<ListboxSelect>>", 함수)` 를 씁니다.
> `bind` 와 `event` 는 10절에서 배웁니다."""

# 코드 칸 바로 뒤에 덧붙이는 것 — 칸 번호 → [덩이, …]
ADD_AFTER = {
    53: [
        {'t': 'md', 'cid': 'x-lb-note', 'add': True, 's': LB_NOTE},
        {'t': 'code', 'cid': 'x-lb', 'add': True, 'mode': 'tk', 'file': '19-2_리스트박스_고르기.py', 's': LB_CODE, 'window': True},
        {'t': 'md', 'cid': 'x-lb-try', 'add': True, 's': LB_TRY},
    ],
}

ADD = {
    43: ('`"#FF8800"` 처럼 **16진수**로 줄 수 있습니다.', [
        {'t': 'md', 'cid': 'x-hex', 'add': True, 's': HEX_NOTE},
        {'t': 'color', 'cid': 'x-color', 'add': True},
    ]),
}

FIX = {
    0: [
        ('# 13장. tkinter로 창이 있는 프로그램 만들기\n\n**고등학교 정보 · 파이썬 실습 자료집**\n\n'
         '| 학교 | 학년 | 반 | 번호 | 이름 |\n|---|---|---|---|---|\n| 와우고등학교 | | | | |\n\n---\n\n', ''),
        ('- [ ] ', '- '),
        ('> **이 노트북 쓰는 법**\n> 1. 회색 칸(코드 셀)을 누르고 `Shift + Enter` 를 누르면 실행됩니다.\n',
         '> **이 앱 쓰는 법**\n> 1. 코드 칸 아래의 **▶ 실행** 을 누르면 실행됩니다. (`Ctrl + Enter` 도 됩니다)\n'),
        ('> 3. 「직접 해 보기」 칸은 여러분이 채우는 곳입니다.', '> 3. 코드는 마음껏 고쳐서 다시 실행해 보세요. 「↺ 되돌리기」 로 처음 코드가 돌아옵니다.'),
    ],
    1: 'SET', # 코랩 안내 → 이 앱 안내 (START_NOTE)
    2: [('아래 칸을 실행하면 코랩에도 tkinter 가 **들어 있다는 것**은 확인할 수 있습니다. (창만 못 띄웁니다.)',
         '아래 칸을 실행하면 tkinter 가 **들어 있다는 것**을 확인할 수 있습니다.')],
    4: [('아래 칸을 실행해 파일을 만드세요.', '아래 칸을 실행해 보세요. 오른쪽에 창이 뜹니다.')],
    18: [('IDLE 에서 실행해 오류 메시지를 읽어 보세요.', '실행해 오류 메시지를 읽어 보세요.')],
    21: [('아래 칸에서 **괄호의 차이**를 코랩에서도 확인할 수 있습니다.', '아래 칸에서 **괄호의 차이**를 확인해 봅시다.')],
    26: [('### 먼저 계산 부분만 코랩에서 확인해 봅시다', '### 먼저 계산 부분만 확인해 봅시다')],
    39: [('3단계 파일을 IDLE 에서 열어 버튼을', '3단계 코드를 실행해 버튼을')],
    57: [('### 🤔 좌표를 코랩에서 계산해 봅시다', '### 🤔 좌표를 계산해 봅시다')],
    63: [('검은 화면에만 빨간 글씨가 쌓이는 셈입니다.', '아래 터미널에만 빨간 글씨가 쌓이는 셈입니다.')],
    64: [('IDLE 에서 실행한 뒤 회색 상자를 눌러 보세요.', '실행한 뒤 회색 상자를 눌러 보세요.')],
    67: [('### 키보드로 도형 움직이기', '### [심화] 키보드로 도형 움직이기')],   # 2026-12-02 사용자 지시
    75: [('`eval()` 이 정말 코드를 실행하는지 코랩에서 확인해 봅시다.', '`eval()` 이 정말 코드를 실행하는지 확인해 봅시다.')],
    77: [('지금까지 만든 `.py` 파일들을 **하나로 압축**합니다.',
          '지금까지 실행해 본 예제를 `.py` 파일로 **한꺼번에** 받을 수 있습니다. 고친 칸은 고친 코드로 담깁니다.\n\n'
          '압축을 풀고 **IDLE** 로 열어 **F5** 를 누르면 진짜 창이 뜹니다.\n'
          '파일 하나만 받고 싶다면 코드 칸 아래의 **⬇ .py 받기** 를 누르세요.')],
    78: 'DROP', 79: 'DROP', 80: 'DROP', 81: 'DROP',   # 코랩 전용 — 압축 · files.download
    82: [('**먼저 손으로 답을 예상한 뒤**, 아래 칸에서 실행해 확인해 보세요.',
          '**먼저 스스로 답을 생각한 뒤** 칸에 적고 **[확인]** 을 눌러 보세요.')],
    83: [('> 이 장의 확인 문제는 대부분 **손으로 답하는 문제**입니다. 코드를 쓰는 문제는 파일로 저장해 IDLE 에서 확인하세요.',
          '> 막히면 **[힌트]** 를 눌러 보세요. 힌트가 가리키는 절로 바로 갈 수 있습니다.\n'
          '> 16~18번은 코드를 쓰는 문제입니다. 실행해 창을 확인한 뒤 **[확인]** 을 누르면 앱이 대신 눌러 보고 채점합니다.')],
    84: [('(이 노트북 맨 위에 답이 있습니다.)', '(「시작」 쪽에 실마리가 있습니다.)')],
    92: [('(`07_섞으면_오류.py` 를 IDLE 에서 실행해 확인해 보세요.)', '(4절의 `07_섞으면_오류.py` 를 실행해 확인해 보세요.)')],
    99: [('> 아래 칸을 채운 뒤 실행해 파일을 만들고, 내려받아 IDLE 에서 확인하세요.',
          '> 아래 칸에 코드를 쓰고 ▶ 실행으로 창을 확인한 뒤 **[확인]** 을 누르세요.')],
    105: [('\n---\n\n*© 2026 티쳐무 · 학교 수업 목적으로만 사용합니다.*', '')],
}


def text_of(cell):
    s = cell.get('source', '')
    return ''.join(s) if isinstance(s, list) else s


def main():
    nb = json.load(open(NOTEBOOK, encoding='utf-8'))
    cells = nb['cells']
    used = set()

    def fixed(i, src):
        rule = FIX.get(i)
        if rule is None:
            return src
        used.add(i)
        if rule == 'DROP':
            return None
        if rule == 'SET':
            return START_NOTE
        for old, new in rule:
            if old not in src:
                raise SystemExit(f'⚠ {i}번 칸에서 고칠 글을 찾지 못했습니다 — 노트북이 바뀌었나요?\n   찾은 글: {old[:80]!r}')
            src = src.replace(old, new)
        return src

    added = set()

    def put_md(sec, i, cid, text):
        """글 칸 하나를 넣는다. ADD 표에 있으면 표시한 글 바로 뒤에서 갈라 덧붙일 덩이를 끼운다."""
        rule = ADD.get(i)
        if rule is None:
            sec['blocks'].append({'t': 'md', 'cid': cid, 's': text})
            return
        mark, extra = rule
        k = text.find(mark)
        if k < 0:
            raise SystemExit(f'⚠ {i}번 칸에서 덧붙일 자리를 찾지 못했습니다 — 노트북이 바뀌었나요?\n   찾은 글: {mark[:80]!r}')
        added.add(i)
        k += len(mark)
        head, tail = text[:k].strip('\n'), text[k:].strip('\n')
        if head:
            sec['blocks'].append({'t': 'md', 'cid': cid, 's': head})
        sec['blocks'].extend(extra)
        if tail:
            sec['blocks'].append({'t': 'md', 'cid': cid + 'b', 's': tail})

    sections = []
    sec = {'id': 'start', 'no': None, 'title': '시작', 'blocks': []}
    sections.append(sec)
    quiz = None

    for i, cell in enumerate(cells):
        src = fixed(i, text_of(cell).replace('\r', ''))
        if src is None:
            continue
        cid = f'c{i:03d}'
        if cell['cell_type'] == 'markdown':
            body = re.sub(r'^\s*---\s*\n+', '', src)
            m = re.match(r'##\s+(.+?)\s*\n', body + '\n')
            if m and not body.startswith('###'):
                title = m.group(1).strip()
                rest = body[m.end():].strip('\n')
                num = re.match(r'(\d+)\.\s*(.*)', title)
                if num:
                    sec = {'id': f's{num.group(1)}', 'no': int(num.group(1)), 'title': num.group(2), 'blocks': []}
                elif '내려받기' in title:
                    sec = {'id': 'files', 'no': None, 'title': '예제 파일 내려받기', 'blocks': []}
                elif '확인 문제' in title:
                    sec = {'id': 'quiz', 'no': None, 'title': '확인 문제', 'blocks': []}
                elif '체크리스트' in title:
                    sec = {'id': 'end', 'no': None, 'title': '마무리 체크리스트', 'blocks': []}
                else:
                    raise SystemExit(f'⚠ 모르는 절 제목: {title}')
                sections.append(sec)
                quiz = None
                if sec['id'] == 'end':
                    items = [re.sub(r'^- \[ \]\s*', '', l) for l in rest.split('\n') if l.startswith('- [ ]')]
                    others = '\n'.join(l for l in rest.split('\n') if not l.startswith('- [ ]')).strip()
                    if others:
                        sec['blocks'].append({'t': 'md', 'cid': cid, 's': others})
                    sec['blocks'].append({'t': 'check', 'cid': cid, 'items': items})
                    continue
                if rest:
                    put_md(sec, i, cid, rest)
                if sec['id'] == 'files':
                    sec['blocks'].append({'t': 'zip', 'cid': cid})
                continue
            # 확인 문제 한 문항
            q = re.match(r'###\s+(\d+)번\.\s*(.+?)\n(.*)', body + '\n', re.S)
            if sec['id'] == 'quiz' and q:
                quiz = {'t': 'quiz', 'cid': cid, 'no': int(q.group(1)), 'q': q.group(2).strip(), 'body': tidy_quiz(q.group(3))}
                # 고르기 문항 — 「① …」 네 줄을 보기로 떼어 낸다 (앱이 누르는 단추로 그린다)
                lines = quiz['body'].split('\n')
                marks = [l for l in lines if re.match(r'^[①②③④]\s', l)]
                if len(marks) == 4 and len({l[0] for l in marks}) == 4:
                    quiz['choices'] = [l[1:].strip() for l in marks]
                    quiz['body'] = '\n'.join(l for l in lines if l not in marks).strip('\n')
                sec['blocks'].append(quiz)
                continue
            put_md(sec, i, cid, body.strip('\n'))
        else:
            file = None
            code = src
            m = re.match(r'%%writefile\s+(\S+)\s*\n', src)
            if m:
                file = m.group(1)
                code = src[m.end():]
            code = code.rstrip('\n') + '\n'
            if sec['id'] == 'quiz' and quiz is not None:
                quiz['starter'] = code
                quiz['file'] = file
                continue
            mode = 'tk' if 'tkinter' in code else 'py'
            block = {'t': 'code', 'cid': cid, 'mode': mode, 'file': file, 's': code}
            if mode == 'tk':
                block['window'] = bool(re.search(r'\bTk\s*\(\s*\)', code))
            sec['blocks'].append(block)
            if i in ADD_AFTER:
                added.add(i)
                sec['blocks'].extend(ADD_AFTER[i])

    missing = sorted(set(FIX) - used)
    if missing:
        raise SystemExit(f'⚠ 고칠 칸 {missing} 을(를) 쓰지 않았습니다 — 노트북 칸 번호가 바뀌었나요?')
    if (set(ADD) | set(ADD_AFTER)) - added:
        raise SystemExit(f'⚠ 덧붙일 칸 {sorted((set(ADD) | set(ADD_AFTER)) - added)} 을(를) 쓰지 않았습니다 — 노트북 칸 번호가 바뀌었나요?')
    if '19_리스트박스.py' not in text_of(cells[53]):
        raise SystemExit('⚠ 53번 칸이 19_리스트박스.py 가 아닙니다 — 리스트박스 예제를 덧붙일 자리가 바뀌었나요?')

    out = {'title': '13장. tkinter로 창이 있는 프로그램 만들기', 'source': os.path.basename(NOTEBOOK), 'sections': sections}
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
        f.write('\n')

    codes = [b for s in sections for b in s['blocks'] if b['t'] == 'code']
    quizzes = [b for s in sections for b in s['blocks'] if b['t'] == 'quiz']
    # 「코랩」 이 남은 글 — 이 앱 안내(c001)와 확인 문제 보기는 일부러 남긴 것이다
    left = [(b['cid'], b.get('s', '')) for s in sections for b in s['blocks']
            if b['t'] == 'md' and b['cid'] != 'c001' and '코랩' in b.get('s', '')]
    print(f'절 {len(sections)}개 · 코드 칸 {len(codes)}개(tkinter {sum(b["mode"] == "tk" for b in codes)}) · 확인 문제 {len(quizzes)}개 → {os.path.relpath(OUT, APP)}')
    for c, s in left:
        print(f'  · {c} 에 「코랩」 이 남아 있습니다 — {s[:60]!r}')


def tidy_quiz(body):
    """문항 글에서 「답: ______」 같은 쓰는 줄을 걷어 낸다(앱이 입력 칸을 따로 그린다).
    줄 끝의 실마리 「(…)」 는 남긴다. 코드 울타리 안의 빈칸(____)은 그대로 둔다."""
    out, fence = [], False
    for line in body.strip('\n').split('\n'):
        if line.strip().startswith('```'):
            fence = not fence
            out.append(line)
            continue
        if not fence and '____' in line:
            hint = re.search(r'\(([^()]*)\)\s*$', line)
            if hint and '___' not in hint.group(1):
                out.append(f'*({hint.group(1).strip()})*')
            continue
        out.append(line)
    return '\n'.join(out).strip('\n')


if __name__ == '__main__':
    main()
