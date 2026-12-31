// 짧은 녹음과 어림 분석. 소리는 이 기기 밖으로 나가지 않습니다.
import { speech, rhythm } from '../shared/train.js';
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
/** 녹음을 시작합니다. 마이크를 쓸 수 없으면 null. */
export async function startVoice() {
  if (!canRecord()) return null; let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return null; }
  const type = ['audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t)), rec = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 48000 } : undefined), chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data); const off = () => stream.getTracks().forEach((t) => t.stop()); window.addEventListener('pagehide', off, { once: true });
  const end = new Promise((ok) => { rec.onstop = () => { off(); window.removeEventListener('pagehide', off); ok(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); }; }); rec.start();
  return { stop() { if (rec.state !== 'inactive') rec.stop(); return end; } };
}
/** 말한 시간과 멈춘 횟수. 읽지 못하는 소리 형식이면 null. */
export async function measure(blob) {
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; const ctx = new C();
  try { const b = await ctx.decodeAudioData(await blob.arrayBuffer()); return speech(b.getChannelData(0), b.sampleRate); } catch { return null; } finally { ctx.close().catch(() => {}); }
}
export const factText = (m) => (m ? (m.talk ? `약 ${m.secs}초 가운데 ${m.talk}초 말함 · 1초 넘게 멈춤 ${m.pauses}번` : '목소리가 거의 들리지 않았어요') : '');
/** 소리(녹음 또는 파일 주소)의 리듬. 읽지 못하면 null */
export async function rhythmOf(x) {
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; const ctx = new C();
  try { const raw = x instanceof Blob ? await x.arrayBuffer() : await (await fetch(x)).arrayBuffer(), b = await ctx.decodeAudioData(raw); return rhythm(b.getChannelData(0), b.sampleRate); } catch { return null; } finally { ctx.close().catch(() => {}); }
}
