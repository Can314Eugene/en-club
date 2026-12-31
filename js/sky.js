// 내 별(모은 문장)의 저장소. 이 기기에만 있습니다. 담은 문장은 훈련의 ‘지난 문장’에도 들어갑니다.
import { S, local, toast } from './core.js';
import { emptyStars, addStar, editStar, dropStar, fromLogs, cleanStars, mergeStars, todayStar, keyOf } from '../shared/stars.js';
import { bankNow, bankAdd, bankSeed } from './train.js';
let mem = null, who = 0; // 화면을 그릴 때마다 저장소를 다시 읽지 않도록 들고 있습니다.
export const sky = () => { if (!mem || who !== S.me.id) { const v = local.get('stars'); mem = v && Array.isArray(v.list) ? { ...emptyStars(), ...v } : emptyStars(); who = S.me.id; } return mem; };
window.addEventListener('storage', () => { mem = null; }); // 다른 창에서 담은 것도 보이게
const save = (st) => { mem = st; local.set('stars', st); };
export const stars = () => sky().list;
let index = null, of = null; /** 문장으로 별 찾기. 목록이 바뀔 때만 색인을 새로 만듭니다. */
export const starOf = (en) => { const { list } = sky(); if (of !== list) { of = list; index = new Map(list.map((x) => [keyOf(x.en), x])); } return index.get(keyOf(en)); };
export const byId = (id) => sky().list.find((x) => x.id === id);
/** 기록에 새로 생긴 문장을 별로 옮깁니다. */
export function syncLogs() { const now = sky(), next = fromLogs(now, Object.values(S.logs), bankNow()); if (next === now) return; const n = now.list.length; save(next); bankSeed(next.list.slice(n)); }
/** 담기. 이미 있으면 그 별을 돌려줍니다. */
export function collect(item) { const r = addStar(sky(), item, S.today); if (r.error) { toast(r.error); return null; } if (!r.dup) { save(r.st); bankAdd([{ en: r.star.en, ko: r.star.ko, own: r.star.cat === 'mine' }]); } return { star: r.star, dup: !!r.dup }; }
export const change = (id, body) => save(editStar(sky(), id, body));
export const drop = (id) => save(dropStar(sky(), id));
/** 말함(said) · 대화에서 씀(talk) · 실제로 씀(real) */
export function shine(en, how) { const x = starOf(en); if (x) change(x.id, { [how]: x[how] + 1 }); return !!x; }
export const today = () => todayStar(stars(), bankNow(), S.today);
export const starData = () => (sky().list.length || sky().gone.length ? sky() : undefined);
export const restoreStars = (v) => { if (!v) return 0; const n = sky().list.length; save(mergeStars(sky(), cleanStars(v))); bankAdd(sky().list.map((x) => ({ en: x.en, ko: x.ko, own: x.cat === 'mine' }))); return sky().list.length - n; };
