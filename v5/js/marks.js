// 목소리 비교: 같은 질문에 60초씩 답한 녹음을 이 기기에 모아 처음과 지금을 견줍니다. 지울 때까지 남습니다.
import { S, h, fillEl, btn, toast, speak, formatDay, confirmSheet } from './core.js';
import { startVoice, measure, factText } from './voice.js';
import { dateNum } from '../shared/rules.js';
import { myLevel } from './game.js';
export const QUESTION = 'Tell me about yourself and your business.', LIMIT = 60;
let dbp; const db = () => (dbp ||= new Promise((ok, no) => { const r = indexedDB.open('enclub5p-marks', 1); r.onupgradeneeded = () => r.result.createObjectStore('m', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); }; }));
const tx = async (mode, fn) => { const r = fn((await db()).transaction('m', mode).objectStore('m')); return new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
export async function allMarks() { try { return (await tx('readonly', (s) => s.getAll())).filter((x) => x.uid === S.me.id).sort((a, b) => a.date.localeCompare(b.date)); } catch { return []; } }
export const wipeMarks = async () => { try { await tx('readwrite', (s) => s.clear()); } catch { /* 저장이 막힌 브라우저 */ } };
/** 처음이거나 3주가 지났으면 남길 때입니다. */
export async function markDue() { const a = await allMarks(); if (!a.length) return '첫 목소리 60초 남기기'; return dateNum(S.today) - dateNum(a.at(-1).date) >= 21 * 86400000 ? '이번 달 목소리 60초 남기기' : ''; }
let urls = [], live = null, tick = null;
export function leave() { clearInterval(tick); tick = null; live?.stop(); live = null; urls.forEach((u) => URL.revokeObjectURL(u)); urls = []; }
const audio = (blob) => { const u = URL.createObjectURL(blob); urls.push(u); return h('audio', { controls: true, src: u }); };
export async function renderMarks(el) {
  leave(); const list = await allMarks(); if (!el) return;
  const card = (x, name) => h('div', { class: 'mark-card' }, h('b', {}, `${name} · ${formatDay(x.date)}`), audio(new Blob([x.data], { type: x.type })), h('small', {}, [x.level && `${x.level}단계`, factText(x.fact)].filter(Boolean).join(' · ')), btn('지우기', async () => { if (!(await confirmSheet('이 녹음을 지울까요?', '지운 녹음은 되돌릴 수 없어요.', '지우기', true))) return; await tx('readwrite', (s) => s.delete(x.id)); renderMarks(el); }, 'quiet small'));
  const spot = h('div', { class: 'mark-spot' }), first = list[0], last = list.at(-1);
  fillEl(el, h('h2', {}, '목소리 비교'), h('p', { class: 'muted' }, '한 달에 한 번, 같은 질문에 대본 없이 60초 말해요. 처음 목소리와 나란히 들어 보세요.'), h('p', { class: 'conversation-prompt', lang: 'en' }, QUESTION),
    list.length > 0 && h('div', { class: 'mark-pair' }, card(first, '처음'), list.length > 1 && card(last, '지금')), list.length > 2 && h('details', {}, h('summary', {}, `그 사이 녹음 ${list.length - 2}개`), list.slice(1, -1).map((x) => card(x, '중간'))), spot,
    h('p', { class: 'muted small-text' }, '녹음은 이 기기에만 있고, 지울 때까지 남아요. 말한 시간과 멈춘 횟수는 소리 크기로 어림한 값이에요.')); ready(el, spot);
}
function ready(el, spot) { fillEl(spot, h('div', { class: 'actions' }, btn('60초 녹음 시작', () => run(el, spot), 'primary'), btn('질문 듣기', () => speak(QUESTION)))); }
async function run(el, spot) {
  live = await startVoice(); if (!live) return toast('마이크를 쓸 수 없어요. 브라우저의 마이크 허용을 확인해 주세요.'); const t0 = Date.now(), left = h('p', { class: 'bigtime', role: 'timer' }, String(LIMIT));
  const stop = async () => { if (!live) return; clearInterval(tick); const v = live; live = null; const secs = Math.round((Date.now() - t0) / 1000), blob = await v.stop(); if (!spot.isConnected) return; done(el, spot, blob, secs); };
  tick = setInterval(() => { const n = LIMIT - Math.floor((Date.now() - t0) / 1000); left.textContent = Math.max(0, n); if (n <= 0) stop(); }, 250);
  fillEl(spot, left, h('p', { class: 'muted center' }, '멈춰도 괜찮아요. 아는 말로 이어 가세요.'), btn('여기까지', stop, 'primary big'));
}
async function done(el, spot, blob, secs) {
  const fact = await measure(blob);
  fillEl(spot, h('div', { class: 'mark-card' }, h('b', {}, `방금 녹음 · ${secs}초`), audio(blob), h('small', {}, factText(fact))), h('div', { class: 'actions' }, btn('이 녹음 남기기', async () => {
    try { await tx('readwrite', putRow({ id: `${S.me.id}:${S.today}`, uid: S.me.id, date: S.today, type: blob.type.split(';')[0], data: await blob.arrayBuffer(), secs, fact, level: myLevel() })); } catch { return toast('이 기기에 녹음을 남기지 못했어요.'); }
    toast('목소리를 남겼어요.'); renderMarks(el);
  }, 'primary'), btn('다시 하기', () => ready(el, spot))));
}
const putRow = (row) => (s) => s.put(row);
