// 산책의 소리와 별의 가락. 녹음 파일 없이 기기에서 바로 만들어 냅니다.
import { local } from './core.js';
let ctx = null, bed = null, tune = null;
export const soundOn = () => local.get('sound') !== false;
export const setSound = (v) => { local.set('sound', v); if (!v) { stopBed(); stopTune(); } };
const open = () => { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx ||= new C(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; };
function noise(c, secs = 4) { const b = c.createBuffer(1, c.sampleRate * secs, c.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.2; } const n = c.sampleRate / 10; for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - Math.floor(n) + i] * (1 - k); } const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = secs - 0.1; return s; }
const BEDS = { wind: [420, 0.09, 0.05], sea: [620, 0.13, 0.1], rain: [2400, 0, 0.07], city: [260, 0.05, 0.05], forest: [900, 0.07, 0.035] };
/** 바람·파도·빗소리 같은 낮은 배경음 */
export function startBed(kind) {
  stopBed(); if (!soundOn()) return; const c = open(); if (!c) return; const [cut, slow, vol] = BEDS[kind] || BEDS.wind, src = noise(c), f = c.createBiquadFilter(), g = c.createGain(), out = c.createGain(); f.type = kind === 'rain' ? 'highpass' : 'lowpass'; f.frequency.value = kind === 'rain' ? 1200 : cut; g.gain.value = vol; out.gain.value = 0; out.gain.linearRampToValueAtTime(1, c.currentTime + 2.5); const all = [src];
  if (slow) { const l = c.createOscillator(), d = c.createGain(); l.frequency.value = slow; d.gain.value = vol * 0.65; l.connect(d).connect(g.gain); l.start(); all.push(l); }
  src.connect(f).connect(g).connect(out).connect(c.destination); src.start(); bed = { all, out };
}
export function stopBed() { if (!bed || !ctx) return; const b = bed; bed = null; const t = ctx.currentTime; b.out.gain.cancelScheduledValues(t); b.out.gain.setValueAtTime(b.out.gain.value, t); b.out.gain.linearRampToValueAtTime(0, t + 0.6); b.all.forEach((x) => x.stop(t + 0.7)); }
/** 녹음하는 동안 배경음을 끕니다. */
export const hold = (on) => { if (bed && ctx) bed.out.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.1); };
/** 가락 연주. onNote(i)는 음이 울릴 때마다 불립니다. 끝나면 true, 멈추면 false. */
export function playTune({ notes, secs }, onNote) {
  stopTune(); const c = soundOn() ? open() : null, t0 = (c?.currentTime || 0) + 0.15; let done; const end = new Promise((ok) => { done = ok; }), timers = notes.map((n, i) => setTimeout(() => onNote?.(i), (n.t + 0.15) * 1000)), oscs = [];
  if (c) { const out = c.createGain(), echo = c.createDelay(1), back = c.createGain(); out.gain.value = 0.16; echo.delayTime.value = 0.34; back.gain.value = 0.32; out.connect(c.destination); out.connect(echo); echo.connect(back).connect(echo); back.connect(c.destination); for (const n of notes) for (const [mul, type, v] of [[1, 'sine', 1], [2, 'triangle', 0.18], ...(n.last ? [[0.5, 'sine', 0.55]] : [])]) { const o = c.createOscillator(), g = c.createGain(), a = t0 + n.t, l = n.len + 0.9; o.type = type; o.frequency.value = 440 * 2 ** ((n.n - 69) / 12) * mul; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + 0.02); g.gain.exponentialRampToValueAtTime(0.001, a + l); o.connect(g).connect(out); o.start(a); o.stop(a + l); oscs.push(o); } tune = { out }; } else tune = {};
  timers.push(setTimeout(() => { tune = null; done(true); }, (secs + 0.8) * 1000)); tune.stop = () => { timers.forEach(clearTimeout); oscs.forEach((o) => { try { o.stop(); } catch { /* 이미 끝남 */ } }); done(false); }; return end;
}
export function stopTune() { const t = tune; tune = null; t?.stop?.(); }
/** 퀘스트 효과음. 짧고 작게, 끌 수 있습니다. */
export const sfxOn = () => local.get('sfx') !== false; export const setSfx = (v) => local.set('sfx', v);
const TONES = { ok: [[660, 0], [880, 0.08]], combo: [[660, 0], [880, 0.07], [1175, 0.14]], no: [[262, 0], [220, 0.1]], win: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]] };
export function sfx(kind) { if (!sfxOn()) return; try { const c = open(); if (!c) return; for (const [f, at] of TONES[kind]) { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.22); } } catch { /* 소리를 못 내는 브라우저 */ } }
