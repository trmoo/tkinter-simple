/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유 */
/* ============================================================================
 * run.js — 코드 칸 하나를 돌린다 (브라우저 안의 미니 파이썬)
 *
 * 노트북은 「앞 칸을 기억한다」. 2번 칸에서 만든 변수를 5번 칸에서 쓸 수 있다.
 * 그래서 칸을 돌릴 때 **앞 칸들을 조용히 먼저 실행**하고, 화면에는
 * **이 칸이 찍은 것만** 보여 준다. (코랩에서 위에서부터 실행한 것과 같다)
 *
 * ⚠ node 로 불러다 시험한다. DOM 을 만들지 말 것.
 * ========================================================================== */
import { runPython } from '../lib/pymini.js';

/* 앞 칸과 이 칸의 출력을 가르는 표식.
 * 앞 칸의 출력 길이로 떼어 내면, 객체의 메모리 번지처럼 돌릴 때마다 달라지는 값이
 * 앞 칸에 있을 때 앞머리가 어긋난다. 그래서 표식을 한 번 찍고 그 뒤만 보여 준다. */
const MARK = '@@CELL@@';
const MARK_CODE = "print('@@CELL@@', end='')";

/** 앞 칸들을 이어 붙인 글 + 이 칸 → 「이 칸이 찍은 것」만 돌려준다 */
export function runCell({ ctx = '', ctxInputs = [], src, inputs = [], files = {} } = {}) {
  const feed = [...ctxInputs, ...inputs];
  // 앞 칸을 조용히 먼저 실행하고, 표식 뒤에 찍힌 것만 보여 준다
  // ⚠ 줄 수로 떼어 내면 안 된다 — input( ) 의 안내 글이나 print(end='') 는 줄을 끝내지 않아
  //    앞 칸의 마지막 줄과 이 칸이 찍은 첫 글자가 한 줄에 붙기 때문이다.
  const program = ctx.trim() ? `${ctx}\n${MARK_CODE}\n${src}` : src;
  const r = runPython(program, { inputs: feed, files });
  const whole = r.lines.join('\n');
  const cut = whole.indexOf(MARK);
  // ⚠ 표식 바로 뒤부터가 이 칸의 출력이다. 맨 앞의 빈 줄을 지우면 안 된다 — print( ) 로 한 줄 띄우는 예제가 어긋난다
  const mine = cut >= 0 ? whole.slice(cut + MARK.length) : whole.split(MARK).join('');
  const lines = mine === '' ? [] : mine.split('\n');
  return {
    ok: r.ok,
    stdout: mine + (mine ? '\n' : ''),
    lines,
    stderr: r.stderr || '',
    errorType: r.errorType || null,
    errorMsg: r.errorMsg || '',
    errorLine: r.errorLine || null,
    vars: r.vars || [],
    files: r.files || {},
    fileLog: r.fileLog || [],
    raw: r,
  };
}

/** 미니 파이썬이 다룰 수 없는 코드인가 — 「앱 안의 오류」 는 우리 해석기의 한계다 */
export function unsupported(r) {
  return r.errorType === 'InternalError' || /지원하지 않/.test(r.errorMsg || '');
}

/** 출력 견주기 — 줄 끝 공백·마지막 빈 줄은 눈감아 주고, 객체의 메모리 번지는 견주지 않는다
 *  (`<__main__.Book object at 0x…>` 의 번지는 진짜 파이썬도 돌릴 때마다 달라진다) */
export function sameOutput(a, b) {
  const tidy = (s) => String(s ?? '').replace(/\r/g, '')
    .replace(/0x[0-9a-fA-F]+/g, '0x…')
    .split('\n').map((L) => L.replace(/[ \t]+$/, '')).join('\n').replace(/\n+$/, '');
  return tidy(a) === tidy(b);
}
