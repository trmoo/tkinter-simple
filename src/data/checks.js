/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  확인 문제 16~18번(코드를 쓰는 문제)의 자동 검사.
 *  학생 코드를 하나 더 띄워 사람 대신 글자를 넣고 단추를 누른 뒤, 창에 보이는 것을 읽는다.
 *  → [{ ok, text }] — 줄마다 무엇을 보았는지. 하나라도 ok 가 아니면 아직이다.
 *  ⚠ node 로 불러다 시험한다. DOM 을 만들지 말 것.
 */
import { launch, find, widgetsOf, click, type, newErrors, itemsOf } from '../tk/scenario.js';
import { colorOf } from '../tk/options.js';

const tidy = (s) => String(s ?? '').replace(/\s+/g, '');
const shown = (p, kind) => widgetsOf(p, kind).filter((w) => w.manager);       // 화면에 놓인 것만
const sameColor = (a, b) => { try { return colorOf(a) === colorOf(b); } catch (e) { return false; } };

/** 띄우기부터 실패하면 그 까닭 한 줄 */
function start(src) {
  const r = launch(src);
  if (r.ok) return { p: r.p };
  let why = r.why;
  if (!r.p.error && !r.p.flash && !r.p.app.roots.length) why = '아직 창을 만들지 않았어요. Tk( ) 로 창을 만들고 맨 아래에 mainloop( ) 를 넣으세요.';
  return { fail: [{ ok: false, text: why }] };
}

/** 단추를 누르고, 그때 난 오류가 있으면 돌려준다 */
function press(p, btn) {
  const n = p.cbErrors.length;
  click(p, btn);
  return newErrors(p, n)[0] || null;
}

/* ── 16번 · 인사 ─────────────────────────────────────────────── */
export function checkGreet(src) {
  const s = start(src);
  if (s.fail) return s.fail;
  const { p } = s;
  const out = [];
  const entry = find(p, 'Entry');
  const btn = find(p, 'Button', { has: '인사' });
  if (!entry) return [{ ok: false, text: '이름을 넣을 입력 칸(Entry)이 없어요.' }];
  if (!entry.manager) return [{ ok: false, text: '입력 칸을 만들었지만 화면에 놓지 않았어요 — pack( ) 을 잊지 않았나요?' }];
  if (!btn) return [{ ok: false, text: '글자가 「인사」 인 단추가 없어요.' }];
  if (!btn.manager) return [{ ok: false, text: '[인사] 단추를 만들었지만 화면에 놓지 않았어요.' }];
  out.push({ ok: true, text: '입력 칸과 [인사] 단추가 있다' });

  for (const name of ['홍길동', '김여름']) {
    const want = `${name}님, 안녕하세요!`;
    type(p, entry, name);
    const before = p.stdout;
    const err = press(p, btn);
    if (err) { out.push({ ok: false, text: `「${name}」 을 넣고 [인사] 를 눌렀더니 오류가 났어요 — ${err.last}` }); break; }
    const labels = shown(p, 'Label').map((w) => w.shownText);
    if (labels.some((t) => tidy(t) === tidy(want))) { out.push({ ok: true, text: `「${name}」 → 라벨에 「${want}」` }); continue; }
    const hidden = widgetsOf(p, 'Label').find((w) => !w.manager && tidy(w.shownText) === tidy(want));
    const printed = p.stdout.slice(before.length).includes(name);
    const close = labels.find((t) => t.includes(name));
    let why = `「${name}」 을 넣고 눌렀는데 라벨에 「${want}」 가 보이지 않아요.`;
    if (hidden) why = '글자는 바뀌었지만 그 라벨을 화면에 놓지 않았어요 — pack( ) 을 확인하세요.';
    else if (close) why = `이름은 나오지만 모양이 달라요 — 지금은 「${close}」`;
    else if (printed) why = '터미널에 찍혔어요. 터미널이 아니라 창의 라벨에 나타나야 합니다 — result["text"] = … 로 바꿔 보세요.';
    else if (name === '김여름' && labels.some((t) => t.includes('홍길동'))) why = '다른 이름을 넣어도 처음 이름이 나와요 — entry.get( ) 으로 그때그때 꺼냈나요?';
    out.push({ ok: false, text: why });
    break;
  }
  return out;
}

/* ── 17번 · 캔버스 그림 ───────────────────────────────────────── */
export function checkDrawing(src) {
  const s = start(src);
  if (s.fail) return s.fail;
  const { p } = s;
  const out = [];
  const cv = find(p, 'Canvas');
  if (!cv) return [{ ok: false, text: '캔버스(Canvas)가 없어요.' }];
  if (!cv.manager) return [{ ok: false, text: '캔버스를 만들었지만 화면에 놓지 않았어요 — canvas.pack( )' }];

  const w = Number(cv.cget('width')), h = Number(cv.cget('height'));
  out.push(w === 400 && h === 300
    ? { ok: true, text: '캔버스 크기 400×300' }
    : { ok: false, text: `캔버스 크기가 ${w}×${h} 이에요. 400×300 이어야 합니다.` });
  out.push(sameColor(cv.cget('background'), 'yellow')
    ? { ok: true, text: '노란 배경' }
    : { ok: false, text: '캔버스 배경이 노랑이 아니에요 — Canvas(…, bg="yellow")' });

  const items = itemsOf(cv);
  const ovals = items.filter((it) => it.type === 'oval');
  const good = ovals.find((it) => it.coords.join(',') === '150,100,250,200');
  if (!ovals.length) out.push({ ok: false, text: '원(create_oval)이 없어요.' });
  else if (!good) {
    const c = ovals[0].coords;
    const centerStyle = c.includes(200) && c.includes(150) && (c.includes(50) || c.includes(100));
    out.push({ ok: false, text: centerStyle
      ? `원의 좌표가 (${c.join(', ')}) 이에요. create_oval 은 중심·반지름이 아니라 「감싸는 사각형」 의 두 꼭짓점을 받습니다.`
      : `원의 좌표가 (${c.join(', ')}) 이에요. 중앙에 지름 100 인 원은 (150, 100, 250, 200) 입니다.` });
  } else if (!sameColor(good.fill, 'red')) out.push({ ok: false, text: '원의 자리는 맞는데 빨강이 아니에요 — fill="red"' });
  else out.push({ ok: true, text: '중앙에 지름 100 인 빨간 원' });

  const text = items.find((it) => it.type === 'text' && tidy(it.text).includes(tidy('내가 그린 그림')));
  if (!text) out.push({ ok: false, text: '「내가 그린 그림」 글자(create_text)가 없어요.' });
  else if (!(text.coords[1] > 200 && text.coords[1] < 300)) {
    out.push({ ok: false, text: `글자의 y 가 ${text.coords[1]} 이에요. 원 아래(원의 바닥 y=200 보다 아래, 캔버스 안)에 두세요. y 는 아래로 갈수록 커집니다.` });
  } else out.push({ ok: true, text: '원 아래에 「내가 그린 그림」' });
  return out;
}

/* ── 18번 · 계수기 ───────────────────────────────────────────── */
export function checkCounter(src) {
  const s = start(src);
  if (s.fail) return s.fail;
  const { p } = s;
  const out = [];
  const showing = (t) => shown(p, 'Label').some((w) => tidy(w.shownText) === t);
  const buttons = shown(p, 'Button');
  const plus = buttons.find((b) => /1/.test(b.shownText));
  const reset = buttons.find((b) => b.shownText.includes('초기화'));
  if (!showing('0')) return [{ ok: false, text: '처음에 0 을 보여 주는 라벨이 없어요.' }];
  if (!plus) return [{ ok: false, text: '글자에 1 이 들어간 [＋1] 단추가 없어요.' }];
  if (!reset) return [{ ok: false, text: '글자가 「초기화」 인 단추가 없어요.' }];
  out.push({ ok: true, text: '처음에 0 · [＋1] · [초기화] 단추' });

  const step = (btn, want, what) => {
    const err = press(p, btn);
    if (err) {
      const tip = err.type === 'UnboundLocalError' ? ' — 함수 안에서 바깥 변수를 바꾸려면 global 이 필요합니다.' : '';
      out.push({ ok: false, text: `${what} 를 눌렀더니 오류가 났어요: ${err.last}${tip}` });
      return false;
    }
    return true;
  };
  for (let i = 0; i < 3; i++) if (!step(plus, null, '[＋1]')) return out;
  if (!showing('3')) { out.push({ ok: false, text: '[＋1] 을 세 번 눌렀는데 3 이 보이지 않아요.' }); return out; }
  out.push({ ok: true, text: '[＋1] 세 번 → 3' });
  if (!step(reset, null, '[초기화]')) return out;
  if (!showing('0')) { out.push({ ok: false, text: '[초기화] 를 눌렀는데 0 으로 돌아가지 않아요.' }); return out; }
  out.push({ ok: true, text: '[초기화] → 0' });
  if (!step(plus, null, '[＋1]')) return out;
  out.push(showing('1')
    ? { ok: true, text: '초기화한 뒤 [＋1] → 1 (숫자가 정말 0 으로 돌아갔다)' }
    : { ok: false, text: '초기화한 뒤 [＋1] 을 눌렀더니 1 이 아니에요 — 글자만 0 으로 바꾸고 변수는 그대로 두지 않았나요? (global)' });
  return out;
}

export const CHECKS = { greet: checkGreet, drawing: checkDrawing, counter: checkCounter };
