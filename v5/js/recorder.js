import { h, voiceUrl, api, toast, S, btn, act, confirmSheet } from './core.js';
/** 녹음 한 칸. onDone은 녹음을 마쳤을 때 불립니다. */
export function recorderBox(getDate, onDone) {
  let rec = null, stream = null, blob = null, url = '', limit = null, tick = null, t0 = 0;
  const info = h('p', { class: 'muted small-text' }), audio = h('audio', { controls: true, class: 'hidden' });
  const start = h('button', { type: 'button', class: 'recbtn', 'aria-label': '녹음 시작' }, h('i'), h('span', {}, '녹음하기'));
  const keep = btn('보관하기', async () => { const r = await api('POST', '/voice/' + getDate(), blob, blob.type.split(';')[0]); S.data.voices = [...S.data.voices.filter((v) => v.date !== r.date), r]; toast('나만 들을 수 있게 보관했어요.'); reset(); }, 'quiet small');
  const wipe = btn('보관한 녹음 지우기', async () => { const v = saved(); if (!v || !(await confirmSheet('녹음을 지울까요?', '지운 녹음은 되돌릴 수 없어요.', '지우기', true))) return; await api('DELETE', '/voice/' + v.id); S.data.voices = S.data.voices.filter((x) => x.id !== v.id); reset(); }, 'quiet small');
  const saved = () => S.data?.voices.find((v) => v.date === getDate());
  const box = h('div', { class: 'recbox' }, start, audio, h('div', { class: 'actions tight' }, keep, wipe), info);
  const stopTracks = () => { stream?.getTracks().forEach((t) => t.stop()); stream = null; };
  function draw() {
    const on = rec?.state === 'recording', v = saved();
    start.classList.toggle('on', on); start.lastChild.textContent = on ? '그만하기' : blob || v ? '다시 녹음' : '녹음하기'; start.setAttribute('aria-label', on ? '녹음 끝내기' : '녹음 시작');
    const src = blob ? url : v ? voiceUrl(v) : ''; audio.classList.toggle('hidden', on || !src); if (src && audio.getAttribute('src') !== src) audio.src = src;
    keep.classList.toggle('hidden', on || !blob); wipe.classList.toggle('hidden', on || !v);
    if (!on) info.textContent = v && !blob ? `보관 중 · ${v.expires_at.slice(5, 10).replace('-', '/')}에 자동으로 지워져요.` : blob ? '이 기기에만 있어요. 보관하면 나만 다시 들을 수 있어요.' : '';
  }
  const reset = () => { blob = null; if (url) URL.revokeObjectURL(url); url = ''; audio.removeAttribute('src'); draw(); };
  start.onclick = act(async () => {
    if (rec?.state === 'recording') return rec.stop();
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return void (info.textContent = '이 브라우저에서는 녹음할 수 없어요. 소리 내어 읽고 ‘말했어요’를 눌러 주세요.');
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { info.textContent = '마이크를 쓸 수 없어요. 소리 내어 읽고 ‘말했어요’를 눌러도 괜찮아요.'; return; }
    const chunks = []; const type = ['audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t)); rec = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 48000 } : undefined);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => { clearTimeout(limit); clearInterval(tick); stopTracks(); if (url) URL.revokeObjectURL(url); blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); url = URL.createObjectURL(blob); draw(); onDone?.(); };
    rec.start(); t0 = Date.now(); limit = setTimeout(() => rec.state === 'recording' && rec.stop(), 60000); tick = setInterval(() => { info.textContent = `녹음 중 ${Math.round((Date.now() - t0) / 1000)}초 · 최대 60초`; }, 500); info.textContent = '녹음 중 0초 · 최대 60초'; draw();
  });
  window.addEventListener('pagehide', stopTracks); draw(); box.redraw = reset; return box;
}
