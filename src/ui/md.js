/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  노트북의 설명 글(마크다운)을 화면 요소로 바꾼다.
 *
 *  노트북에 실제로 쓰인 것만 다룬다 —
 *  제목(###) · 굵게 · 코드(`) · 목록 · 번호 목록 · 체크 목록 · 표 · 인용(>) · 코드 울타리(```) · 줄(---)
 *  ⚠ 글을 html 로 넣지 않는다(태그가 섞여도 글자 그대로 보인다). node 로 불러다 시험한다.
 */
import { h } from './dom.js';

/** 한 줄 안의 꾸밈 — **굵게** · `코드` · **`굵은 코드`** · *기울임* */
export function inline(text) {
  const out = [];
  // 굵은 코드를 맨 앞에서 잡는다 — 안 그러면 「**`get()`**」 의 별표 사이에 ` 가 끼어 별표가 글자 그대로 남는다
  const re = /\*\*`([^`\n]+)`\*\*|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*\n]+)\*/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(h('strong', {}, h('code', {}, m[1])));
    else if (m[2] !== undefined) out.push(h('strong', {}, m[2]));
    else if (m[3] !== undefined) out.push(h('code', {}, m[3]));
    else out.push(h('em', {}, m[4]));
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (line) => line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map((s) => s.trim());

/** 마크다운 글 한 덩이 → 요소 목록 */
export function md(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 코드 울타리
    if (/^\s*```/.test(line)) {
      const body = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) body.push(lines[i++]);
      i++;
      out.push(h('div', { class: 'fence' }, body.join('\n')));
      continue;
    }
    // 줄
    if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) { out.push(h('hr')); i++; continue; }
    // 제목
    const hd = /^(#{1,6})\s+(.*)$/.exec(line);
    if (hd) {
      out.push(h(hd[1].length <= 3 ? 'h3' : 'h4', {}, ...inline(hd[2])));
      i++;
      continue;
    }
    // 표
    if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push(h('table', {},
        h('thead', {}, h('tr', {}, ...head.map((c) => h('th', {}, ...inline(c))))),
        h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((c) => h('td', {}, ...inline(c))))))));
      continue;
    }
    // 인용
    if (/^\s*>/.test(line)) {
      const body = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push(h('blockquote', {}, ...md(body.join('\n'))));
      continue;
    }
    // 목록 (체크 목록 포함)
    if (/^\s*([-*+]|\d+\.)\s/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      let todo = false;
      while (i < lines.length && /^\s*([-*+]|\d+\.)\s/.test(lines[i])) {
        let body = lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, '');
        if (/^\[[ xX]\]\s*/.test(body)) { todo = true; body = body.replace(/^\[[ xX]\]\s*/, ''); }
        i++;
        // 이어지는 줄(들여쓴 줄)은 같은 항목에 붙인다
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*+]|\d+\.)\s/.test(lines[i])) {
          body += ' ' + lines[i++].trim();
        }
        items.push(h('li', {}, ...inline(body)));
      }
      out.push(h(ordered ? 'ol' : 'ul', { class: todo ? 'todo' : null }, ...items));
      continue;
    }
    // 빈 줄
    if (!line.trim()) { i++; continue; }
    // 보통 글 — 빈 줄까지 모아 한 문단으로
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^\s*([-*+>|#]|\d+\.|```)/.test(lines[i])) para.push(lines[i++]);
    if (!para.length) { para.push(lines[i++]); }
    // 노트북은 한 문장에 한 줄씩 썼다 — 줄바꿈을 살린다
    out.push(h('p', {}, ...para.flatMap((l, k) => (k ? [h('br'), ...inline(l)] : inline(l)))));
  }
  return out;
}

/** 설명 글 상자 하나 */
export function mdBox(text, cls = 'md') {
  return h('div', { class: cls }, ...md(text));
}
