/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  16진수 색 셈 — 「#FF8800」 ↔ 빨강·초록·파랑 빛의 세기(0~255).
 *
 *  화면의 색은 빛의 세 가지 색(R 빨강 · G 초록 · B 파랑)을 섞어 만든다.
 *  한 빛의 세기는 0~255 (256단계 = 8비트 = 1바이트) 이고, 16진수 두 자리(00~FF)면 딱 나타낼 수 있다.
 *  그래서 색 하나 = 「#」 + 두 자리 × 세 덩이 = 「#RRGGBB」.
 *
 *  화면을 만지지 않는다 — node 로 그대로 불러다 시험한다.
 */
import COLORS from '../tk/colordata.json' with { type: 'json' };

const DIGITS = '0123456789ABCDEF';

/** 0~255 → 16진수 두 자리 (예: 136 → "88") */
export function byteHex(n) {
  const v = clamp(n);
  return DIGITS[Math.floor(v / 16)] + DIGITS[v % 16];   // 앞자리 = 16 으로 나눈 몫, 뒷자리 = 나머지
}

/** 빛의 세기를 0~255 의 정수로 맞춘다 */
export function clamp(n) {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(0, Math.min(255, v)) : 0;
}

/** {r, g, b} → "#FF8800" */
export function toHex({ r, g, b }) {
  return '#' + byteHex(r) + byteHex(g) + byteHex(b);
}

/** 16진수 두 자리를 읽는 셈을 글로 — "FF" → "F(15) × 16 + F(15) = 255" */
export function explainByte(two) {
  const s = String(two).toUpperCase();
  const a = DIGITS.indexOf(s[0]), b = DIGITS.indexOf(s[1]);
  const show = (ch, v) => (v >= 10 ? `${ch}(${v})` : `${ch}`);
  return `${show(s[0], a)} × 16 + ${show(s[1], b)} = ${a * 16 + b}`;
}

/**
 * 학생이 적은 글을 색으로 읽는다.
 *   { ok: true,  rgb, hex, warn }   — warn: 읽기는 했지만 tkinter 에서는 오류가 나는 꼴(「#」 빠짐)
 *   { ok: false, msg }              — 왜 색이 아닌지
 * tkinter 는 「#」 이 없으면 색 이름으로 읽어 unknown color name 오류를 낸다(진짜 Tk 8.6 으로 확인).
 */
export function readHex(text) {
  const raw = String(text ?? '').trim();
  if (!raw) return { ok: false, msg: '# 뒤에 16진수 여섯 자리를 적어 보세요. 예: #FF8800' };
  const hash = raw.startsWith('#');
  const body = hash ? raw.slice(1) : raw;
  const bad = [...body].find((ch) => !/[0-9a-fA-F]/.test(ch));
  if (bad) return { ok: false, msg: `16진수에는 0~9 와 A~F 만 씁니다 — 「${bad}」 는 쓸 수 없어요.` };
  if (body.length !== 6) return { ok: false, msg: `# 뒤에 16진수 여섯 자리(빨강 둘 · 초록 둘 · 파랑 둘)가 와야 합니다. 지금은 ${body.length}자리예요.` };
  const rgb = { r: parseInt(body.slice(0, 2), 16), g: parseInt(body.slice(2, 4), 16), b: parseInt(body.slice(4, 6), 16) };
  return {
    ok: true, rgb, hex: toHex(rgb),
    warn: hash ? null : `tkinter 에서는 앞에 # 을 꼭 붙여야 합니다. "${body}" 라고만 쓰면 색 이름으로 읽어 오류(unknown color name)가 납니다.`,
  };
}

/** 이 색 위에 올릴 글자색 — 밝은 색이면 검정, 어두운 색이면 흰색 */
export function textOn({ r, g, b }) {
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#000000' : '#FFFFFF';
}

// tkinter 색 이름 가운데 영어 낱말로만 된 것(red · skyblue …). gray50 · red1 같은 번호 붙은 이름은 뺀다.
const NAMED = Object.entries(COLORS)
  .filter(([name]) => /^[a-z]+$/.test(name))
  .map(([name, hex]) => ({ name, hex: hex.toUpperCase(), rgb: readHex(hex).rgb }));

/** tkinter 색 이름 → "#008000" (없으면 null). 진짜 Tk 8.6 에서 잰 값이다. */
export function hexOfName(name) {
  const v = COLORS[String(name).toLowerCase()];
  return v ? v.toUpperCase() : null;
}

/** 이 색과 똑같은 tkinter 색 이름들 (예: #00FFFF → ["aqua", "cyan"]) */
export function namesOf(rgb) {
  const hex = toHex(rgb);
  return NAMED.filter((c) => c.hex === hex).map((c) => c.name);
}

/** 가장 가까운 tkinter 색 이름 — 빛 세기 차이의 제곱합이 가장 작은 것 (어림) */
export function nearestName(rgb) {
  let best = null;
  for (const c of NAMED) {
    const d = (c.rgb.r - rgb.r) ** 2 + (c.rgb.g - rgb.g) ** 2 + (c.rgb.b - rgb.b) ** 2;
    if (!best || d < best.d) best = { name: c.name, hex: c.hex, d };
  }
  return best;
}
