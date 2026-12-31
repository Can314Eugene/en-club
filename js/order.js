// 문장 만들기: 단어를 누르면 뒤에 붙고, 끌면 원하는 자리에 들어갑니다. 놓은 단어도 끌거나 눌러서 옮깁니다.
import { h, fillEl } from './core.js';
/** words: 섞인 단어. onChange(문장, 다 놓았는지, 놓은 번호들). start: 이어서 할 번호들 */
export function orderBox(words, { onChange = () => {}, start = [] } = {}) {
  let put = [...start], sel = null, locked = false, drag = null, skip = false;
  const ans = h('div', { class: 'answer orderline', role: 'group', 'aria-label': '내가 만든 문장' }), tools = h('div', { class: 'ordertools' }), pool = h('div', { class: 'tokens' }), say = h('p', { class: 'sr', 'aria-live': 'polite' }), caret = h('i', { class: 'ordercaret hidden', 'aria-hidden': 'true' }), el = h('div', { class: 'orderbox' }, ans, tools, pool, say);
  const text = () => put.map((i) => words[i]).join(' ');
  const set = (list, focus) => { put = list; say.textContent = text(); draw(focus); onChange(text(), put.length === words.length, [...put]); };
  const place = (i, at) => { const l = put.filter((x) => x !== i); l.splice(at ?? l.length, 0, i); set(l, i); };
  const drop = (i) => { sel = null; set(put.filter((x) => x !== i)); pool.children[i].focus({ preventScroll: true }); };
  const shift = (i, d) => { const at = put.indexOf(i) + d; if (at < 0 || at >= put.length) return; sel = i; place(i, at); };
  const chip = (i, on) => { const b = h('button', { type: 'button', class: on ? 'placed' : 'token', lang: 'en', disabled: locked || (!on && put.includes(i)), onclick: () => { if (skip || locked) return; if (!on) { sel = null; set([...put, i]); } else { sel = sel === i ? null : i; draw(i); } } }, words[i]); if (on) { b.setAttribute('aria-pressed', String(sel === i)); b.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); shift(i, d); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); drop(i); } }); } b.addEventListener('pointerdown', (e) => grab(e, b, i, on)); return b; };
  function draw(focus) {
    fillEl(ans, put.length ? put.map((i) => chip(i, true)) : h('span', { class: 'orderhint' }, '단어를 누르거나 여기로 끌어 오세요.'), caret); fillEl(pool, words.map((_, i) => chip(i, false))); const at = put.indexOf(sel), one = (label, fn, off) => h('button', { type: 'button', class: 'secondary small', disabled: off, onclick: fn }, label);
    if (sel !== null && at >= 0 && !locked) fillEl(tools, one('← 앞으로', () => shift(sel, -1), at === 0), one('뒤로 →', () => shift(sel, 1), at === put.length - 1), one('빼기', () => drop(sel))); else fillEl(tools, put.length > 0 && !locked && h('small', {}, '놓은 단어는 끌거나 눌러서 옮길 수 있어요.'));
    if (focus !== undefined && put.includes(focus)) ans.children[put.indexOf(focus)].focus({ preventScroll: true });
  }
  /** 손가락 자리 → 들어갈 번호. 줄이 바뀌어도 읽는 순서로 찾습니다. 문장 칸 밖이면 -1 */
  function spot(x, y, src) {
    const box = ans.getBoundingClientRect(), rs = [...ans.querySelectorAll('.placed')].filter((b) => b !== src).map((b) => b.getBoundingClientRect()); if (x < box.left - 30 || x > box.right + 30 || y < box.top - 40 || y > box.bottom + 6) return { at: -1, below: y > box.bottom + 6 };
    if (!rs.length) return { at: 0 }; const yy = Math.min(rs.at(-1).bottom, Math.max(rs[0].top, y)), k = rs.findIndex((r) => yy < r.top - 4 || (yy <= r.bottom + 4 && x < r.left + r.width / 2)), at = k < 0 ? rs.length : k, r = rs[k < 0 ? rs.length - 1 : k]; return { at, x: (k < 0 ? r.right + 3 : r.left - 5) - box.left - ans.clientLeft, y: r.top - box.top - ans.clientTop, h: r.height };
  }
  function grab(e, b, i, on) {
    if (locked || drag || b.disabled || e.button > 0) return; const id = e.pointerId, x0 = e.clientX, y0 = e.clientY; let moved = false, to = { at: -1 }; drag = b; skip = false;
    const move = (ev) => { if (ev.pointerId !== id) return; const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!moved) { if (Math.hypot(dx, dy) < 7) return; moved = true; b.setPointerCapture(id); b.classList.add('dragging'); } b.style.transform = `translate(${dx}px,${dy}px)`; to = spot(ev.clientX, ev.clientY, b); caret.classList.toggle('hidden', to.x === undefined); if (to.x !== undefined) { caret.style.left = to.x + 'px'; caret.style.top = to.y + 'px'; caret.style.height = to.h + 'px'; } ans.classList.toggle('over', to.at >= 0); };
    const end = (ev) => { if (ev.pointerId !== id) return; for (const [n, f] of [['pointermove', move], ['pointerup', end], ['pointercancel', end]]) window.removeEventListener(n, f); drag = null; b.classList.remove('dragging'); b.style.transform = ''; caret.classList.add('hidden'); ans.classList.remove('over'); if (!moved) return; skip = true; setTimeout(() => { skip = false; }, 0); if (ev.type === 'pointercancel' || locked || !el.isConnected) return; if (to.at >= 0) { sel = null; place(i, to.at); } else if (on && to.below) drop(i); };
    for (const [n, f] of [['pointermove', move], ['pointerup', end], ['pointercancel', end]]) window.addEventListener(n, f);
  }
  draw(); return { el, text, full: () => put.length === words.length, reset() { sel = null; set([]); }, lock() { locked = true; sel = null; draw(); } };
}
