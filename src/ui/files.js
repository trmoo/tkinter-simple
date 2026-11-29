/*! 🪟 tkinter 기초 실습 — © 2026 티쳐무 · 모든 권리 보유
 *  파일 내려받기 — 코드 칸 하나(.py) · 예제 모두(.zip). 인터넷 없이 브라우저 안에서 만든다.
 */
import { makeZip } from './zip.js';

/** 글이나 바이트를 파일로 내려받게 한다 */
export function download(name, data, type = 'text/x-python;charset=utf-8') {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** [{ name, text }] → tkinter_예제.zip */
export function downloadZip(files, name = 'tkinter_예제.zip') {
  download(name, makeZip(files), 'application/zip');
}
