/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  소스 전수 점검 — `npm run check:syntax`
 *
 *  시험(`npm test`)이 모든 절을 그려 보기는 하지만, 그래도 **문법 · 규칙**은 따로 본다.
 *   ① 모든 소스가 문법에 맞는가 (Vite 로 통째로 묶어 본다)
 *   ② 저작권 머리 주석이 파일마다 있는가
 *   ③ 브라우저 기본 대화상자(alert·confirm·prompt)를 쓰지 않았는가
 *   ④ 절 화면 파일에서 window 의 이벤트 · setInterval 을 직접 걸지 않았는가 (화면 수명)
 *   ⑤ 원문자(①ⓐ)를 함수·변수 이름에 쓰지 않았는가 (빌드가 깨진다)
 *   ⑥ 개인정보를 받는 칸(이름·학번)을 만들지 않았는가
 *   ⑦ 화면 코드에서 replaceChildren 을 바로 쓰지 않았는가 (null 이 「null」 글자로 들어간다)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.dirname(HERE);
const 틀림 = [];

/** src 아래의 모든 소스 */
function 모두(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) 모두(p, out);
    else if (/\.(js|mjs)$/.test(f.name)) out.push(p);
  }
  return out;
}
const 소스 = 모두(path.join(APP, 'src'));
const 상대 = (p) => path.relative(APP, p).replace(/\\/g, '/');

/* ── ① 문법 — 묶어 보면 「없는 파일을 부른다」 까지 함께 잡힌다 ───────────── */
try {
  // Vite 로 한 번 묶어 본다 — 문법 오류와 「없는 파일을 부른다」 가 함께 잡힌다
  execFileSync(process.execPath, [
    path.join(APP, 'node_modules/vite/bin/vite.js'), 'build',
    '--logLevel', 'error', '--outDir', 'node_modules/.cache-check', '--emptyOutDir',
  ], { stdio: 'pipe', cwd: APP });
} catch (e) {
  틀림.push(`문법 또는 import 가 어긋난다 —\n${(e.stderr || e.stdout || '').toString().slice(0, 900)}`);
}

/* ── ②~⑥ 파일마다 ────────────────────────────────────────────────────── */
for (const p of 소스) {
  const 글 = fs.readFileSync(p, 'utf8');
  const 이름 = 상대(p);
  const 코드만 = 글.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

  // ② 저작권
  if (!/©\s*2026\s*티쳐무/.test(글.slice(0, 700))) 틀림.push(`${이름}: 머리에 저작권 표시가 없다`);

  // ③ 브라우저 기본 대화상자
  for (const 기본 of ['alert', 'confirm', 'prompt']) {
    const re = new RegExp(`(^|[^.\\w])${기본}\\s*\\(`);
    if (re.test(코드만)) 틀림.push(`${이름}: 브라우저 기본 ${기본}( ) 을 쓰고 있다 — dom.js 의 modal( ) 을 쓸 것`);
  }

  // ④ 화면 수명 — 절 화면 파일은 window 에 직접 걸지 않는다 (절을 넘겨도 살아남아 쌓인다)
  if (/^src\/view\//.test(이름)) {
    if (/window\.addEventListener/.test(코드만)) 틀림.push(`${이름}: 화면 파일에서 window.addEventListener 를 쓰고 있다 — dom.js 의 onWindow( ) 를 쓸 것`);
    if (/setInterval\s*\(/.test(코드만)) 틀림.push(`${이름}: 화면 파일에서 setInterval 을 쓰고 있다 — dom.js 의 screenInterval( ) 을 쓸 것`);
  }

  // ⑦ replaceChildren 에 null 을 넘기면 화면에 「null」 글자가 들어간다 — dom.js 의 fill( ) 을 쓸 것
  if (!/src\/ui\/dom\.js$/.test(이름) && /\.replaceChildren\(/.test(코드만) && /^src\/(view|ui\/run|main)/.test(이름)) {
    틀림.push(`${이름}: replaceChildren 을 바로 쓰고 있다 — dom.js 의 fill( ) 을 쓸 것`);
  }

  // ⑤ 원문자는 이름에 쓸 수 없다 (한글은 되지만 ①ⓐ 는 자바스크립트 식별자가 아니다)
  const 원문자 = 코드만.match(/(?:function|const|let|var)\s+[^\s(=]*[①-⑳ⓐ-ⓩ➀-➓]/g);
  if (원문자) 틀림.push(`${이름}: 원문자를 이름에 쓰고 있다 — ${원문자[0]}`);

  // ⑥ 개인정보 — 이름·학번을 받는 칸을 만들지 않는다
  if (/placeholder:\s*['"][^'"]*(학번|이름을 적|성명)/.test(코드만)) {
    틀림.push(`${이름}: 이름·학번을 받는 칸이 있다 — 이 앱은 개인정보를 받지 않는다`);
  }
}

/* 저장소 · 쿠키에 개인정보를 담지 않는지 (store.js 가 무엇을 적는지) */
const store = fs.readFileSync(path.join(APP, 'src/store.js'), 'utf8');
if (/학번|이름|name\s*:/.test(store.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''))) {
  틀림.push('store.js 가 이름·학번처럼 보이는 것을 저장한다');
}

if (틀림.length) {
  console.error('✗ 소스 점검에서 어긋난 것:');
  for (const x of 틀림) console.error('   - ' + x);
  process.exit(1);
}
console.log(`✓ 소스 ${소스.length}개 — 문법 · 저작권 · 기본 대화상자 · 화면 수명 · 원문자 · 개인정보 모두 좋음`);
