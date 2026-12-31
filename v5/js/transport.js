// 깃허브판 통신: 서버로 보내지 않고 이 기기 안에서 처리합니다.
import { createStore } from './store.js';
import { isDate } from '../shared/rules.js';
export const LOCAL = true;
// 굿모닝팝스 자료는 같은 깃허브 주소에 있어 바로 읽습니다. 내려받기만 하고 보내는 것은 없습니다.
export const GMP = new URL('../GMP/', location.origin + location.pathname.replace(/[^/]*$/, '')).href;
const store = createStore({ getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: (k) => localStorage.removeItem(k) });
// 녹음은 크기가 커서 IndexedDB에 둡니다. 30일이 지나면 지웁니다.
let dbp; const db = () => (dbp ||= new Promise((ok, no) => { const r = indexedDB.open('enclub5p-voice', 1); r.onupgradeneeded = () => r.result.createObjectStore('v', { keyPath: 'date' }); r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); }; }));
const tx = async (mode, fn) => { const s = (await db()).transaction('v', mode).objectStore('v'), r = fn(s); return new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
const urls = new Map(); const drop = (d) => { URL.revokeObjectURL(urls.get(d)); urls.delete(d); };
export const voiceUrl = (v) => urls.get(v.date) || '';
async function voices() { let all; try { all = await tx('readonly', (s) => s.getAll()); } catch { return []; } const out = [], now = new Date().toISOString(); for (const v of all) { if (v.expires_at < now) { await tx('readwrite', (s) => s.delete(v.date)); drop(v.date); continue; } if (!urls.has(v.date)) urls.set(v.date, URL.createObjectURL(new Blob([v.data], { type: v.type }))); out.push({ id: v.date, date: v.date, expires_at: v.expires_at }); } return out; }
async function voice(method, date, body, type) {
  if (!isDate(date)) throw Object.assign(new Error('날짜를 확인해 주세요.'), { status: 400 });
  if (method === 'DELETE') { await tx('readwrite', (s) => s.delete(date)); drop(date); return { ok: true }; }
  if (body.size > 3 * 1024 * 1024) throw Object.assign(new Error('녹음이 너무 길어요.'), { status: 413 });
  const expires_at = new Date(Date.now() + 30 * 86400000).toISOString(), data = await body.arrayBuffer(); try { await tx('readwrite', (s) => s.put({ date, data, type, expires_at })); } catch { throw Object.assign(new Error('이 기기에 녹음을 보관하지 못했어요.'), { status: 507 }); }
  drop(date); urls.set(date, URL.createObjectURL(new Blob([data], { type }))); return { id: date, date, expires_at };
}
export async function send(method, path, body, raw) {
  try {
    if (path.startsWith('/voice/')) return { ok: true, status: 200, body: await voice(method, path.slice(7), body, raw) };
    const r = store.call(method, path, body); if (path === '/state') r.voices = await voices();
    if (method === 'DELETE' && path.startsWith('/logs/')) await voice('DELETE', path.slice(6)).catch(() => {}); if (path === '/me/delete') { await tx('readwrite', (s) => s.clear()).catch(() => {}); [...urls.keys()].forEach(drop); }
    return { ok: true, status: 200, body: r };
  } catch (e) { if (!e.status) throw e; return { ok: false, status: e.status, body: { error: e.message, code: e.code } }; }
}
