import { LOCAL, $, S, api, refresh, toast, flushQueue } from './core.js';
import * as today from './today.js'; import * as learn from './learn.js'; import * as up from './up.js'; import * as talk from './talk.js'; import * as kakao from './kakao.js'; import * as growth from './growth.js'; import * as world from './world.js'; import * as game from './game.js'; import * as level from './level.js';
import { renderGiving } from './giving.js'; import { renderSettings } from './settings.js'; import { renderAdmin } from './admin.js'; import { gate } from './auth.js';
const PAGES = { home: () => { today.renderToday(); }, learn: (p) => learn.openLearn(p), up: up.renderUp, game: (p) => game.openGame(p), guide: () => game.renderGuide(go), level: level.openLevel, talk: talk.renderTalk, world: (p) => world.openWorld(p), sync: kakao.renderSync, records: growth.renderGrowth, rules: renderGiving, menu() {}, settings: renderSettings, admin: renderAdmin };
let page = '', preset = {};
function go(name, p = {}) { preset = p; if (location.hash === '#' + name) show(); else location.hash = name; }
function show() {
  let n = location.hash.slice(1); if (n === 'gmp') { n = 'game'; preset = { deck: 'gmp' }; } if (/^invite=/.test(n)) return void location.reload(); if (!PAGES[n] || !$(n) || (n === 'admin' && S.me.role !== 'admin')) n = 'home'; const p = preset; preset = {};
  if (page === 'world' && n !== 'world') world.closeWorld(); if (n === 'home') { if (page !== 'home') today.resetDay(); game.homeStrip(); } if (page === 'game' && n !== 'game') game.leave(); if (page === 'level' && n !== 'level') level.leave(); const changed = page !== n; page = n;
  document.querySelectorAll('.page').forEach((e) => e.classList.toggle('hidden', e.id !== n)); document.querySelectorAll('.nav,.bottomnav a').forEach((a) => a.setAttribute('aria-current', a.hash === '#' + n ? 'page' : 'false'));
  PAGES[n](p); if (changed) { scrollTo({ top: 0, behavior: 'instant' }); $('app').focus({ preventScroll: true }); } if (n === 'world') requestAnimationFrame(world.replace);
}
function badges() { const set = (c, n) => document.querySelectorAll(c).forEach((e) => { e.textContent = n; e.classList.toggle('hidden', !n); }); set('.pairN', S.data.pairAsks); set('.todoN', S.data.todo); document.querySelectorAll('.adminonly').forEach((e) => e.classList.toggle('hidden', S.me.role !== 'admin')); }
async function start() {
  document.querySelectorAll(LOCAL ? '[data-server]' : '[data-local]').forEach((e) => e.remove());
  try { S.boot = await api('GET', '/boot'); } catch (e) { $('gate').textContent = e.message + ' 연결되면 화면을 새로 열어 주세요.'; window.addEventListener('online', () => location.reload(), { once: true }); return; }
  if (!S.boot.me || /^#(invite|setup)=/.test(location.hash)) return gate();
  S.me = S.boot.me; for (const m of [today, learn, up, talk, kakao, growth, world, game, level].filter((x) => x.setGo)) m.setGo(go);
  await flushQueue(); await refresh(); $('gate').classList.add('hidden'); $('shell').classList.remove('hidden'); badges(); world.bindFloor(); world.bindChat(); world.setLive(() => { badges(); if (page === 'talk') talk.renderTalk(); if (page === 'home') today.renderToday(); if (page === 'records') growth.renderGrowth(); });
  window.addEventListener('hashchange', show); window.addEventListener('state', () => { badges(); if (page === 'home') today.renderToday(); }); show(); world.connect();
  window.addEventListener('online', async () => { if (await flushQueue()) await refresh(); });
  // 다시 열었을 때 날짜가 바뀌었으면 새 하루로
  let seen = Date.now(); document.addEventListener('visibilitychange', async () => { if (document.hidden || Date.now() - seen < 60000) return; seen = Date.now(); try { const was = S.today; await flushQueue(); await refresh(); if (was !== S.today && page === 'home') { today.resetDay(); today.renderToday(); } } catch { /* 다음에 다시 */ } });
}
window.addEventListener('needlogin', () => { if (!S.me) return; world.disconnect(); S.me = null; toast('다시 로그인해 주세요.'); setTimeout(() => location.reload(), 900); });
start().catch((e) => { console.error(e); $('gate').textContent = '화면을 열지 못했어요. 새로고침해 주세요.'; });
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('./sw.js').catch(() => {});
