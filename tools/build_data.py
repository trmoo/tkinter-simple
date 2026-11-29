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
                    sec['blocks'].append({'t': 'md', 'cid': cid, 's': rest})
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
            sec['blocks'].append({'t': 'md', 'cid': cid, 's': body.strip('\n')})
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

    missing = sorted(set(FIX) - used)
    if missing:
        raise SystemExit(f'⚠ 고칠 칸 {missing} 을(를) 쓰지 않았습니다 — 노트북 칸 번호가 바뀌었나요?')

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
