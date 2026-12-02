/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  노트북에서 옮긴 자료가 온전한가 · 보통 파이썬 칸이 진짜 파이썬과 같은 글자를 찍는가.
 */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { 묶음, 확인, 참 } from './harness.mjs';
import { runCell } from '../src/engine/run.js';
import { Program } from '../src/tk/program.js';
import { QUIZ } from '../src/data/quiz.js';

const book = JSON.parse(readFileSync(new URL('../src/data/notebook.json', import.meta.url), 'utf-8'));
const blocks = book.sections.flatMap((s) => s.blocks.map((b) => ({ ...b, sec: s.id })));
const codes = blocks.filter((b) => b.t === 'code');
const quizzes = blocks.filter((b) => b.t === 'quiz');

묶음('노트북 자료');
확인('절 차례', book.sections.map((s) => s.id),
  ['start', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12', 'files', 'quiz', 'end']);
const nbCodes = codes.filter((b) => !b.add);   // 노트북에서 온 칸 (이 앱이 덧붙인 예제는 따로 센다)
확인('코드 칸 수 (tkinter 30 + 보통 파이썬 4)', [nbCodes.filter((b) => b.mode === 'tk').length, nbCodes.filter((b) => b.mode === 'py').length], [30, 4]);
확인('이 앱이 덧붙인 코드 칸 — 리스트박스 고르기 하나', codes.filter((b) => b.add).map((b) => [b.cid, b.file]), [['x-lb', '19-2_리스트박스_고르기.py']]);
확인('확인 문제 번호', quizzes.map((q) => q.no), Array.from({ length: 18 }, (_, i) => i + 1));
확인('마무리 체크리스트 10개', blocks.find((b) => b.t === 'check').items.length, 10);
참('10절 「키보드로 도형 움직이기」 앞에 [심화] (2026-12-02 사용자 지시)',
  book.sections.find((s) => s.id === 's10').blocks.some((b) => b.t === 'md' && b.s.startsWith('### [심화] 키보드로 도형 움직이기')));
참('예제 파일 이름이 겹치지 않는다', new Set(codes.filter((b) => b.file).map((b) => b.file)).size === codes.filter((b) => b.file).length);
참('%%writefile 줄이 코드에 남지 않았다', codes.every((b) => !b.s.includes('%%writefile')));
// 코랩 전용 칸(압축 · files.download)은 들어오지 않았다
참('코랩 전용 코드가 없다', codes.every((b) => !/google\.colab|zipfile|files\.download/.test(b.s)));
// 「코랩에서 확인해 봅시다」 처럼 이 앱에서 맞지 않는 말이 남지 않았다 (시작 쪽 안내와 1번 보기는 일부러 둔 것)
for (const b of blocks.filter((x) => x.t === 'md' && x.cid !== 'c001')) {
  참(`${b.cid}: 코랩·IDLE 에서 「확인해 봅시다」 같은 말이 남지 않았다`, !/코랩에서\s*(확인|계산|도)|IDLE 에서 (열어|실행해 확인)/.test(b.s));
}
// 학생 개인정보 칸(학교 · 반 · 번호 · 이름 표)은 옮기지 않았다
참('이름·번호 표가 없다', !JSON.stringify(book).includes('| 번호 | 이름 |'));

묶음('확인 문제 자료');
for (const q of quizzes) {
  const k = QUIZ[q.no];
  참(`${q.no}번: 정답 자료가 있다`, !!k);
  if (!k) continue;
  if (k.kind === 'choice') {
    확인(`${q.no}번: 보기 네 개`, (q.choices || []).length, 4);
    참(`${q.no}번: 정답 번호가 보기 안에 있다`, k.answer >= 0 && k.answer < 4);
  }
  if (k.kind === 'code') 참(`${q.no}번: 처음 코드와 파일 이름`, !!q.starter && /\.py$/.test(q.file || ''));
  참(`${q.no}번: 힌트가 가리키는 절이 있다`, book.sections.some((s) => s.id === k.hint.see));
  참(`${q.no}번: 해설`, k.explain.length > 0);
  // 문항 글에 「답: ______」 같은 쓰는 줄이 남지 않았다 (코드 울타리 안의 빈칸은 문제의 일부라 둔다)
  const outside = q.body.split('```').filter((_, i) => i % 2 === 0).join('');
  참(`${q.no}번: 쓰는 줄이 걷혔다`, !outside.includes('____'));
}
// ⚠ 4번 해설 — 교재의 「멈춘다」 를 실제대로 고쳤다
참('4번 해설은 「멈춘다」 가 아니라 TclError', QUIZ[4].explain.join(' ').includes('TclError') && !QUIZ[4].explain.join(' ').includes('멈춘다'));

/* ── 보통 파이썬 칸 — 진짜 파이썬 3.12 와 같은 글자를 찍는가 ── */
묶음('보통 파이썬 칸 ↔ 진짜 파이썬');
let python = null;
try { python = execFileSync('python', ['--version'], { encoding: 'utf8' }); } catch (e) { python = null; }
for (const b of codes.filter((x) => x.mode === 'py')) {
  const mine = runCell({ src: b.s });
  참(`${b.cid}: 미니 파이썬에서 오류 없이 돈다`, mine.ok);
  if (!python) continue;
  const real = execFileSync('python', ['-c', b.s], { encoding: 'utf8', env: { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' } });
  // 함수의 메모리 번지(0x…)는 진짜 파이썬도 돌릴 때마다 다르다
  const tidy = (s) => s.replace(/\r/g, '').replace(/0x[0-9a-fA-F]+/g, '0x…');
  확인(`${b.cid}: 찍힌 글자`, tidy(mine.stdout), tidy(real));
}

/* ── tkinter 칸 — 창 없이 글만 찍는 칸(1절) ── */
묶음('tkinter 칸');
const c3 = codes.find((b) => b.mode === 'tk' && !b.window);
const p3 = new Program(c3.s).start();
확인('1절 tkinter 버전 칸', [p3.state, p3.stdout], ['done', 'tkinter 를 불러왔습니다. 버전: 8.6']);
