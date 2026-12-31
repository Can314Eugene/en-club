import { todayKST, formatDay, dow, isWeekend } from '../shared/rules.js';
import { sayFiles, pieces, bestVoice } from '../shared/say.js'; import { VOICES } from '../shared/voicelist.js';
import { LOCAL, GMP, send, voiceUrl } from './transport.js';
export { LOCAL, GMP, voiceUrl };
export const $ = (id) => document.getElementById(id);
/** 글자는 언제나 textContent로만 넣습니다. */
export function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else if (k === 'checked' || k === 'disabled' || k === 'selected' || k === 'hidden') e[k] = !!v; else e.setAttribute(k, v === true ? '' : v);
  }
  add(e, kids); return e;
}
export const add = (e, kids) => { for (const k of kids.flat(Infinity)) if (k !== null && k !== undefined && k !== false && k !== '') e.append(k instanceof Node ? k : String(k)); return e; };
export const fillEl = (el, ...kids) => { el.replaceChildren(); return add(el, kids); };
export const S = { boot: null, me: null, logs: {}, drafts: {}, up: new Set(), data: null, today: todayKST() };
export const holidays = () => (S.data?.schedule || []).filter((x) => x.kind === 'holiday').map((x) => x.date);
export const dayTitle = (d) => S.data?.schedule.find((x) => x.date === d);
export const isRestful = (d) => isWeekend(d) || holidays().includes(d);
export class ApiError extends Error { constructor(m, status, code) { super(m); this.status = status; this.code = code; } }
export async function api(method, path, body, raw) {
  let r;
  try { r = await send(method, path, body, raw); }
  catch { throw new ApiError('인터넷 연결을 확인해 주세요.', 0, 'offline'); }
  const v = r.body;
  if (!r.ok) { if (r.status === 401 && v.code === 'login') window.dispatchEvent(new Event('needlogin')); throw new ApiError(v.error || '잠시 문제가 생겼어요.', r.status, v.code); }
  return v;
}
let timer;
export function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('show'), 3000); }
export const fail = (e) => { if (!(e instanceof ApiError)) console.error(e); if (e.code !== 'login') toast(e.message || '잠시 문제가 생겼어요.'); };
/** 두 번 눌러도 한 번만 보냅니다. */
export const act = (fn) => async (ev) => { const b = ev?.currentTarget; if (b?.dataset.busy) return; if (b) { b.dataset.busy = '1'; b.setAttribute('aria-busy', 'true'); } try { await fn(ev); } catch (e) { fail(e); } finally { if (b) { delete b.dataset.busy; b.removeAttribute('aria-busy'); } } };
export async function refresh() {
  const d = await api('GET', '/state'); S.data = d; S.me = d.me; S.today = d.today; S.logs = Object.fromEntries(d.logs.map((l) => [l.date, l])); S.drafts = d.drafts; S.up = new Set(d.up);
  window.dispatchEvent(new Event('state')); return d;
}
export async function copy(v, msg = '복사했어요. 카카오톡에 붙여 넣어 주세요.') {
  try { await navigator.clipboard.writeText(v); toast(msg); return true; } catch { /* 아래 방법으로 */ }
  sheet('직접 복사해 주세요', h('textarea', { rows: 8, readonly: true, value: v, onfocus: (e) => e.target.select() })); return false;
}
/** 휴대폰에서는 공유 창(카카오톡 선택), 그 밖에는 복사 */
export async function share(text) { if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } } await copy(text); }
export function download(text, name, type) { const u = URL.createObjectURL(new Blob([text], { type })); h('a', { href: u, download: name }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
// 듣기: 앱에 있는 문장은 미리 만든 원어민 발음 파일로, 직접 쓴 문장은 이 기기에서 가장 자연스러운 영어 음성으로 읽습니다.
const clip = typeof Audio === 'undefined' ? null : new Audio(); let turn = 0; if (clip) clip.preload = 'auto';
try { speechSynthesis.getVoices(); } catch { /* 지원하지 않는 브라우저 */ }
export const hush = () => { turn++; if (clip) { clip.onended = null; clip.pause(); } try { speechSynthesis.cancel(); } catch { /* 지원하지 않는 브라우저 */ } };
export const voiceMode = () => { const v = local.get('voice'); return v === 'w' || v === 'm' ? v : 'mix'; };
/** 원어민 발음 파일의 주소. 한 문장이고 파일이 있을 때만 */
export const modelUrl = (en) => { const f = sayFiles(en, VOICES, voiceMode()); return f?.length === 1 ? `voice/${f[0]}.m4a` : ''; };
/** 다 읽으면 끝나는 약속을 돌려줍니다. 중간에 멈추면 끝나지 않습니다. */
export function speak(s, rate = 0.85) {
  if (!s.trim()) { toast('읽을 영어 문장을 먼저 써 주세요.'); return new Promise(() => {}); }
  hush(); const my = turn, mode = voiceMode(), files = clip && sayFiles(s, VOICES, mode);
  return new Promise((ok) => {
    const device = (text) => { if (!('speechSynthesis' in window)) return toast('이 브라우저는 영어 읽기를 지원하지 않아요.'); const u = new SpeechSynthesisUtterance(text), v = bestVoice(speechSynthesis.getVoices(), mode === 'm' ? 'm' : 'w'); u.lang = v?.lang || 'en-US'; u.rate = rate; if (v) u.voice = v; u.onend = () => my === turn && ok(); speechSynthesis.speak(u); };
    if (!files) return device(s); let i = 0;
    const next = () => { if (my !== turn) return; if (i >= files.length) return ok(); clip.src = `voice/${files[i]}.m4a`; clip.defaultPlaybackRate = clip.playbackRate = rate < 0.8 ? 0.72 : 1; clip.onended = () => { i++; setTimeout(next, i < files.length ? 260 : 0); }; clip.play().catch((e) => { if (my === turn && !['AbortError', 'NotAllowedError'].includes(e.name)) device(pieces(s).slice(i).join(' ')); }); }; next();
  });
}
export function sheet(title, ...body) {
  const d = $('sheet'); fillEl(d, h('div', { class: 'sheet-head' }, h('h2', {}, title), h('button', { class: 'xbtn', 'aria-label': '닫기', onclick: () => d.close() }, '✕')), h('div', { class: 'sheet-body' }, body));
  if (!d.open) d.showModal(); return d;
}
export const closeSheet = () => $('sheet').close();
export function confirmSheet(title, text, yes, danger) {
  return new Promise((ok) => { let v = false; const d = sheet(title, h('p', {}, text), h('div', { class: 'actions' }, h('button', { class: danger ? 'primary danger' : 'primary', onclick: () => { v = true; d.close(); } }, yes), h('button', { class: 'secondary', onclick: () => d.close() }, '그만두기'))); d.addEventListener('close', () => ok(v), { once: true }); });
}
export const btn = (label, fn, cls = 'secondary', attrs = {}) => h('button', { type: 'button', class: cls, onclick: act(fn), ...attrs }, label);
export const field = (label, input, hint) => h('label', {}, label, hint && h('span', { class: 'fieldhint' }, hint), input);
export const AV = ['#0c6958', '#3d6fb4', '#b4553d', '#7a55a8', '#8a6510', '#2b7d8f', '#a8476f', '#4d6b2f'];
/** CSP 때문에 style 속성 대신 CSSOM을 씁니다. */
export const face = (p, cls = 'face') => { const e = h('span', { class: cls, 'aria-hidden': 'true' }, [...(p.name || '?')][0]); e.style.background = AV[p.color % 8] || AV[0]; return e; };
export { formatDay, dow };
// 이 기기에 남기는 임시 저장(전송 실패 대비). 회원별로 나눕니다.
const k = (n) => `enclub5p:${S.me?.id || 0}:${n}`;
let closed = false; // 모두 지운 뒤 새로 열리기 전까지, 화면이 다시 그려지며 옛 기록을 되살리지 않게 막습니다.
export const local = { get(n) { try { return JSON.parse(localStorage.getItem(k(n)) || 'null'); } catch { return null; } }, set(n, v) { if (closed) return; try { v === null ? localStorage.removeItem(k(n)) : localStorage.setItem(k(n), JSON.stringify(v)); } catch { /* 저장 공간이 막힌 브라우저 */ } }, wipe() { closed = true; try { Object.keys(localStorage).filter((x) => x.startsWith('enclub5p:')).forEach((x) => localStorage.removeItem(x)); } catch { /* 무시 */ } } };
/** 완료 저장: 인터넷이 끊기면 기기에 두었다가 연결되면 다시 보냅니다. */
export async function saveLog(date, body) {
  try { const r = await api('PUT', '/logs/' + date, body); S.logs[date] = r.log; delete S.drafts[date]; local.set('queue', (local.get('queue') || []).filter((x) => x.date !== date)); local.set('today:' + date, null); S.data.team = r.team; return 'saved'; }
  catch (e) { if (e.code !== 'offline') throw e; const q = (local.get('queue') || []).filter((x) => x.date !== date); q.push({ date, body }); local.set('queue', q); S.logs[date] = { ...body, date, voice: body.voice ? 1 : 0, waiting: true }; return 'queued'; }
}
export async function flushQueue() {
  let sent = 0; for (const x of local.get('queue') || []) { try { await api('PUT', '/logs/' + x.date, x.body); sent++; } catch (e) { if (e.code === 'offline') break; toast(formatDay(x.date) + ' 기록: ' + e.message); } local.set('queue', (local.get('queue') || []).filter((y) => y.date !== x.date)); }
  if (sent) toast(`미뤄 둔 기록 ${sent}건을 저장했어요.`); return sent;
}
