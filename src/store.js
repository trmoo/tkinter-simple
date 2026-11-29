/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  이 브라우저에만 남기는 기록 — 고친 코드 · 확인 문제에 적은 답 · 실행해 본 칸 · 체크리스트 · 마지막으로 본 절.
 *  개인정보(이름·학번)는 받지도 저장하지도 않는다. [기록 지우기] 로 한 번에 지운다.
 */
const KEY = 'tkinter-simple:v1';

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { code: {}, ran: {}, quiz: {}, checks: {}, last: 'start', ...d };
  } catch (e) {
    return { code: {}, ran: {}, quiz: {}, checks: {}, last: 'start' };
  }
}

export const store = load();

let timer = null;
/** 고칠 때마다 쓰지 않고 잠깐 모았다가 한 번에 쓴다 (글자를 칠 때마다 쓰면 느려진다) */
export function save() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 저장소가 막힌 브라우저 — 기록 없이 쓴다 */ }
  }, 300);
}

export function clearAll() {
  for (const k of ['code', 'ran', 'quiz', 'checks']) store[k] = {};
  store.last = 'start';
  try { localStorage.removeItem(KEY); } catch (e) { /* 무시 */ }
}
