// 과거의 나: 문장마다 처음 목소리와 가장 최근 목소리를 이 기기에 남깁니다. 지울 때까지 남고 밖으로 보내지 않습니다.
import { S, h, btn, toast, hush, modelUrl, formatDay, confirmSheet } from './core.js';
import { startVoice, measure, factText, rhythmOf } from './voice.js';
import { plain, rhythmTip } from '../shared/train.js';
import { dateNum } from '../shared/rules.js';
let dbp; const db = () => (dbp ||= new Promise((ok, no) => { const r = indexedDB.open('enclub5p-voices', 1); r.onupgradeneeded = () => r.result.createObjectStore('v', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); }; }));
const tx = async (mode, fn) => { const r = fn((await db()).transaction('v', mode).objectStore('v')); return new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
const idOf = (en, k) => `${S.me.id}:${plain(en)}:${k}`;
export async function voicesOf(en) { try { const [first, last] = await Promise.all(['first', 'last'].map((k) => tx('readonly', (s) => s.get(idOf(en, k))))); return { first: first || null, last: last || null }; } catch { return { first: null, last: null }; } }
export async function allVoices() { try { return (await tx('readonly', (s) => s.getAll())).filter((x) => x.uid === S.me.id); } catch { return []; } }
export async function keepVoice(en, blob, fact) { const had = await voicesOf(en), row = { uid: S.me.id, en, date: S.today, type: blob.type.split(';')[0], data: await blob.arrayBuffer(), fact, at: Date.now() }, k = !had.first || had.first.date === S.today ? 'first' : 'last'; await tx('readwrite', (s) => s.put({ ...row, id: idOf(en, k) })); }
export async function dropVoices(en) { for (const k of ['first', 'last']) await tx('readwrite', (s) => s.delete(idOf(en, k))).catch(() => {}); }
export const wipeVoices = async () => { try { await tx('readwrite', (s) => s.clear()); } catch { /* 저장이 막힌 브라우저 */ } };
let urls = [], live = null, stopLive = null;
export function quiet() { stopLive = null; const v = live; live = null; v?.stop(); urls.forEach((u) => URL.revokeObjectURL(u)); urls = []; }
export const player = (x) => { const u = URL.createObjectURL(x instanceof Blob ? x : new Blob([x.data], { type: x.type })); urls.push(u); return h('audio', { controls: true, src: u }); };
export const ago = (d) => { const n = Math.round((dateNum(S.today) - dateNum(d)) / 86400000); return n < 1 ? '오늘' : n === 1 ? '어제' : n < 60 ? `${n}일 전` : n < 365 ? `${Math.floor(n / 30)}개월 전` : `${Math.floor(n / 365)}년 전`; };
const barRow = (name, r) => { const row = h('div', { class: 'rbars', 'aria-hidden': 'true' }, r.bars.map(() => h('i'))); [...row.children].forEach((e, i) => { e.style.height = `${Math.max(8, r.bars[i] * 100)}%`; }); return h('div', { class: 'rrow' }, h('span', {}, name, h('small', {}, `${r.secs}초`)), row); };
/** 본보기 발음과 내 말의 리듬을 나란히. 발음 점수가 아닙니다. */
async function compareRhythm(en, blob, box) { const u = modelUrl(en); if (!u) return; const [a, b] = await Promise.all([rhythmOf(u), rhythmOf(blob)]); if (!a || !b || !box.isConnected) return; box.replaceChildren(h('b', {}, '본보기와 리듬 비교'), barRow('본보기', a), barRow('나', b), h('p', {}, rhythmTip(a, b)), h('small', {}, '길이와 힘주는 곳만 봐요. 발음이 맞는지는 판단하지 않아요.')); }
/** 따라 말하기 버튼. 녹음하면 이 기기에 남고, 마이크가 없으면 말했다고 표시만 합니다. onSaid: 말한 뒤, hold: 배경 소리를 잠시 끄는 함수 */
export function sayBox(en, { onSaid, hold = () => {}, past = true } = {}) {
  const old = h('div', { class: 'pastme' }), out = h('div', { class: 'saidout', 'aria-live': 'polite' }); let again = false;
  const rec = h('button', { type: 'button', class: 'saybtn' }, '🎙 따라 말하기'), plainSay = btn('녹음 없이 말했어요', () => { onSaid?.(); plainSay.disabled = true; plainSay.textContent = '✓ 말했어요'; }, 'linkbtn');
  rec.onclick = async () => {
    if (live && stopLive) return stopLive(); hush(); hold(true); rec.disabled = true; const v = await startVoice(); rec.disabled = false; if (!rec.isConnected) { v?.stop(); return hold(false); }
    if (!v) { hold(false); onSaid?.(); return toast('마이크 없이 진행할게요. 소리 내어 말하면 충분해요.'); }
    live = v; rec.classList.add('on'); rec.textContent = '■ 다 말했어요'; const limit = setTimeout(() => stopLive?.(), 30000);
    stopLive = async () => { stopLive = null; clearTimeout(limit); live = null; const blob = await v.stop(); hold(false); if (!rec.isConnected) return; rec.classList.remove('on'); rec.textContent = '🎙 다시 말하기'; const [m, ry] = await Promise.all([measure(blob), rhythmOf(blob)]), fact = m && { ...m, len: ry?.secs || 0 }; let kept = true; try { await keepVoice(en, blob, fact); } catch { kept = false; }
      onSaid?.(); plainSay.remove(); again = true; out.replaceChildren(h('div', { class: 'mark-card' }, h('b', {}, '방금 내 목소리'), player(blob), h('small', {}, [factText(fact), kept ? '이 기기에만 남아요' : '이 기기에 남기지 못했어요'].filter(Boolean).join(' · ')), kept && btn('이 문장의 녹음 지우기', async () => { if (!out.closest('dialog') && !(await confirmSheet('이 문장의 녹음을 지울까요?', '처음 목소리까지 지워지고 되돌릴 수 없어요.', '지우기', true))) return; await dropVoices(en); out.replaceChildren(h('p', { class: 'muted' }, '녹음을 지웠어요.')); old.replaceChildren(); }, 'linkbtn'))); const rb = h('div', { class: 'rhythm', 'aria-live': 'polite' }); out.append(rb); compareRhythm(en, blob, rb); };
  };
  if (past) voicesOf(en).then(({ first, last }) => { if (!old.isConnected || again || !first || first.date === S.today) return; old.replaceChildren(h('p', { class: 'pastline' }, `${ago(first.date)}의 내가 남긴 목소리예요.`), h('div', { class: 'mark-pair' }, h('div', { class: 'mark-card' }, h('b', {}, `처음 · ${formatDay(first.date)}`), player(first), h('small', {}, factText(first.fact))), last && h('div', { class: 'mark-card' }, h('b', {}, `최근 · ${formatDay(last.date)}`), player(last), h('small', {}, factText(last.fact))))); });
  return h('div', { class: 'saybox' }, old, h('div', { class: 'sayrow' }, rec), plainSay, out);
}
