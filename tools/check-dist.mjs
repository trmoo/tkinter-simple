/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  빌드 결과를 검사한다. 하나라도 어긋나면 빌드를 실패시킨다.
 *  ★ 글자 검사만으로는 「흰 화면」 을 못 잡는다 — 가짜 DOM 위에서 빌드본을 **실제로 돌려** 본다.
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import vm from 'node:vm';
import { 가짜세상 } from './fake-dom.mjs';

const 집 = process.argv[2] || 'dist/index.html';
const 틀림 = [];

if (!existsSync(집)) {
  console.error('✗ dist/index.html 이 없습니다.');
  process.exit(1);
}

const 글 = readFileSync(집, 'utf8');
const 크기 = statSync(집).size;
const 세기 = (토막) => (글.match(new RegExp(토막, 'g')) || []).length;

if (크기 < 200000) 틀림.push(`파일이 너무 작습니다 (${크기} 바이트) — 합치기가 안 된 것 같습니다`);
if (크기 > 3000000) 틀림.push(`파일이 너무 큽니다 (${크기} 바이트)`);

/* 바깥 자원을 하나도 보지 않아야 한다 — 인터넷 없는 교실에서도 더블클릭으로 열린다 */
if (/<script[^>]+src=/.test(글)) 틀림.push('바깥 스크립트를 부르고 있습니다');
if (/<link[^>]+stylesheet/.test(글)) 틀림.push('바깥 스타일시트를 부르고 있습니다');
if (/\bsrc="https?:/.test(글)) 틀림.push('바깥 주소를 자원으로 부르고 있습니다');
if (글.includes('/assets/')) 틀림.push('assets 경로가 남아 있습니다');

const 스크립트자리 = 글.indexOf('<script');
const 여는태그 = 글.slice(스크립트자리, 글.indexOf('>', 스크립트자리) + 1);
const 스크립트 = 글.slice(스크립트자리 + 여는태그.length, 글.lastIndexOf('</script>'));
if (!/type\s*=\s*["']module["']/.test(여는태그) && 스크립트자리 < 글.indexOf('id="app"')) {
  틀림.push('스크립트가 #app 보다 앞에 있습니다 — DOM 이 없는 상태로 돌아 흰 화면이 됩니다');
}
try {
  // eslint-disable-next-line no-new-func
  new Function(스크립트);
} catch (e) {
  틀림.push(`합쳐 넣은 스크립트가 파싱되지 않습니다 — ${e.message}`);
}

/* 저작권 표시 — HTML 주석 · /*! 배너(둘째 줄까지) · 화면 푸터 */
const 저작권 = 세기('티쳐무');
if (저작권 < 3) 틀림.push(`저작권 표시가 ${저작권}곳뿐입니다 (3곳 이상이어야 합니다)`);
// ⚠ 배너는 **둘째 줄**로 확인한다 — 첫 줄이나 `/*!` 만 보면 CSS 머리 주석에 걸려 늘 통과한다
if (!글.includes('학교 수업 목적으로만 이용해 주세요. 무단 배포·상업적 이용을 금합니다. */')) {
  틀림.push('스크립트 저작권 배너(둘째 줄)가 없습니다 — Vite 8 에서는 postBanner 를 써야 합니다');
}

/* ★★ 빌드본을 실제로 돌려 첫 화면이 그려지는지 본다 */
try {
  const 세상 = 가짜세상();
  세상.requestAnimationFrame = () => 0;
  세상.cancelAnimationFrame = () => {};
  세상.performance = { now: () => 0 };
  세상.Event = class { constructor(t) { this.type = t; } };
  세상.navigator = { userAgent: 'node' };
  세상.TextEncoder = TextEncoder;
  세상.window.location.hash = '#s2';
  const ctx = vm.createContext(세상);
  vm.runInContext(스크립트, ctx, { filename: 'dist-bundle.js' });

  const 글자 = 세상.document.body.textContent || '';
  if (!세상.앱.children.length) 틀림.push('빌드본을 돌렸더니 화면에 아무것도 그려지지 않았습니다 (흰 화면)');
  else {
    if (!글자.includes('tkinter 기초 실습')) 틀림.push('첫 화면에 앱 이름이 없습니다');
    if (!글자.includes('2. 창 하나 띄우기')) 틀림.push('주소(#s2)의 절이 열리지 않았습니다');
    if (!글자.includes('12. 실습해 보기') || !글자.includes('확인 문제')) 틀림.push('목차가 빠졌습니다');
    if (!글자.includes('학교 수업 목적으로만 이용해 주세요.')) 틀림.push('화면 푸터의 저작권 문구가 없습니다');
    // 코드 칸을 실행해 가짜 tkinter 가 빌드본 안에서도 도는지
    const 실행 = 세상.훑기(세상.앱).find((e) => e.tagName === 'BUTTON' && e.textContent.includes('▶ 실행'));
    if (!실행) 틀림.push('2절에 ▶ 실행 단추가 없습니다');
    else {
      실행.fire('click');
      if (!세상.훑기(세상.앱).some((e) => e.classList.contains('cell-out'))) 틀림.push('실행 뒤 결과 자리가 없습니다');
    }
  }
} catch (e) {
  틀림.push(`빌드본을 돌리다 멈췄습니다 — ${e.message}`);
}

if (틀림.length) {
  console.error('✗ 빌드 결과 점검에서 어긋난 것:');
  for (const x of 틀림) console.error('   - ' + x);
  process.exit(1);
}
console.log(`✓ 빌드 결과 좋음 — ${(크기 / 1024).toFixed(0)}KB · 저작권 표시 ${저작권}곳 · 바깥 자원 0개 · 첫 화면 그려짐 · 코드 칸 실행됨`);
