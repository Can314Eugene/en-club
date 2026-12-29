// 카카오톡 내보내기 분석(규칙 기반). 브라우저 안에서만 돌고, 원문은 어디에도 보내지 않습니다.
import { isDate, addDays, monday, sundayOf, minFor } from './rules.js';

export function csvParse(input) {
  const s = input.replace(/^\uFEFF/, '');
  const rows = []; let r = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"') { if (q && s[i + 1] === '"') { cell += '"'; i++; } else if (q || !cell) q = !q; else cell += '"'; }
    else if (c === ',' && !q) { r.push(cell); cell = ''; }
    else if ((c === '\n' || c === '\r') && !q) { if (c === '\r' && s[i + 1] === '\n') i++; r.push(cell); if (r.some((x) => x.trim())) rows.push(r); r = []; cell = ''; }
    else cell += c;
  }
  if (cell.length || r.length) { r.push(cell); rows.push(r); }
  return rows;
}
export function isoDate(s) {
  const m = String(s).match(/(20\d{2})\s*[-/.년]\s*(\d{1,2})\s*[-/.월]\s*(\d{1,2})/);
  if (!m) return '';
  const d = `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  return isDate(d) ? d : '';
}
function clock(s) {
  const m = String(s).match(/(오전|오후|AM|PM)?\s*(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?/i);
  if (!m) return '';
  let h = +m[2]; const ap = (m[1] || m[4] || '').toUpperCase();
  if ((ap === '오후' || ap === 'PM') && h < 12) h += 12;
  if ((ap === '오전' || ap === 'AM') && h === 12) h = 0;
  return h > 23 ? '' : `${String(h).padStart(2, '0')}:${m[3]}`;
}
const TIME = String.raw`(?:(?:오전|오후|AM|PM)\s*)?\d{1,2}:\d{2}(?::\d{2})?(?:\s*(?:AM|PM))?`;
// 휴대폰 TXT: "2027년 1월 4일 오전 8:00, 이름 : 내용" / "2027. 1. 4. 오전 8:00, 이름 : 내용"
const PHONE = new RegExp(String.raw`^\s*(20\d{2}(?:년\s*\d{1,2}월\s*\d{1,2}일|\.\s*\d{1,2}\.\s*\d{1,2}\.?))\s*(${TIME}),\s*(.+?)\s:\s?(.*)$`, 'i');
const PHONE_SYSTEM = new RegExp(String.raw`^\s*20\d{2}(?:년\s*\d{1,2}월\s*\d{1,2}일|\.\s*\d{1,2}\.\s*\d{1,2}\.?)\s*${TIME}(?:,.*)?$`, 'i');
// PC TXT: "[이름] [오전 8:00] 내용"
const PC = new RegExp(String.raw`^\s*\[(.+?)\]\s*\[(${TIME})\]\s?(.*)$`, 'i');
// 날짜 줄: "--------------- 2027년 1월 4일 월요일 ---------------"
const DATE_LINE = /^\s*-*\s*20\d{2}년\s*\d{1,2}월\s*\d{1,2}일(?:\s*[월화수목금토일]요일)?\s*-*\s*$/;

export function parseChat(text, type) {
  const out = [];
  if (type === 'csv') {
    const rows = csvParse(text);
    const head = (rows.shift() || []).map((v) => v.trim().toLowerCase());
    const di = head.findIndex((v) => /date|날짜|시간|time/.test(v));
    const ni = head.findIndex((v) => /user|name|sender|작성자|이름|보낸/.test(v));
    const mi = head.findIndex((v) => /message|내용|메시지|대화/.test(v));
    if (Math.min(di, ni, mi) < 0) throw new Error('CSV에서 날짜·이름·내용 열을 찾지 못했어요. 카카오톡에서 내보낸 파일인지 확인해 주세요.');
    for (const row of rows) {
      const date = isoDate(row[di]), name = (row[ni] || '').trim();
      if (date && name) out.push({ date, time: clock(String(row[di]).replace(/^.*?20\d{2}\D+\d{1,2}\D+\d{1,2}\D/, '')), name, message: row[mi] || '' });
    }
    return out;
  }
  let date = '', cur = null;
  for (const line of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const ph = line.match(PHONE);
    if (ph) { date = isoDate(ph[1]); cur = { date, time: clock(ph[2]), name: ph[3].trim(), message: ph[4] }; out.push(cur); continue; }
    const pc = line.match(PC);
    if (pc && date) { cur = { date, time: clock(pc[2]), name: pc[1].trim(), message: pc[3] }; out.push(cur); continue; }
    if (DATE_LINE.test(line)) { date = isoDate(line); cur = null; continue; }
    if (PHONE_SYSTEM.test(line)) { cur = null; continue; }
    if (cur) cur.message += '\n' + line;
  }
  return out.filter((r) => r.date && r.name);
}

export function extractEnglish(s) {
  const uniq = new Set();
  for (const raw of String(s).split(/\r?\n/)) {
    const l = raw.trim().replace(/^[-•*●▪✔☑✅\s\d.)]+/, '').trim();
    if (/^https?:|^www\.|^\[.*\]$|^file|^voice message|^audio file/i.test(l)) continue;
    if (/\bEN Club\b/i.test(l) && /20\d{2}-\d{2}-\d{2}/.test(l)) continue; // 앱이 만든 공유 머리줄
    for (let x of l.split(/(?<=[.!?])\s+(?=[A-Z])/)) {
      x = x.trim();
      if (!x || x.length > 350) continue;
      const latin = (x.match(/[A-Za-z]/g) || []).length, ko = (x.match(/[가-힣]/g) || []).length, words = x.match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) || [];
      if ((words.length >= 3 || (words.length === 2 && /[.!?]$/.test(x))) && latin >= 5 && ko <= 2 && latin / Math.max(1, x.length) > 0.45) uniq.add(x);
    }
  }
  return [...uniq].slice(0, 60);
}
export const voiceMark = (s) => /(?:^|\n)\s*(?:음성\s*(?:메시지|파일|녹음)|보이스톡|voice\s*message|audio\s*(?:file|message)|(?:파일:\s*)?[^\n]{1,120}\.(?:m4a|mp3|wav|aac|ogg|webm|amr))\s*$/im.test(s);
/** 앱의 '말하기 완료' 문구는 본인 확인이므로 음성 파일과 구별합니다. */
export const selfVoice = (s) => /말하기 완료/.test(s);
const RESTWORD = /(?:오늘|내일|이번\s*주|출장|휴가|여행|몸|아파|개인\s*사정)[^\n]{0,30}(?:쉬(?:어|겠|ㄹ|고|ㅂ|니)|쉽니다|쉴게|휴식|못\s*(?:합|해|할)|어렵)|(?:^|\n)\s*휴식\s*(?:$|\n)/;
export const restMark = (s) => RESTWORD.test(s);

/** 글 안에 적힌 학습 날짜. 올린 날과 같은 주이고 미래가 아닐 때만 씁니다. */
export function studyDateIn(message, posted) {
  const ok = (d) => d && d <= posted && d >= monday(posted);
  const full = isoDate(message);
  if (ok(full)) return full;
  const m = String(message).match(/(?:^|[\s(\[])(\d{1,2})\s*(?:\/|월\s*)\s*(\d{1,2})\s*일?\s*(?:자|분|치)?\s*(?:보충|인증|학습|영어|미션)/);
  if (!m) return '';
  const d = `${posted.slice(0, 4)}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  return isDate(d) && ok(d) ? d : '';
}

/** 날짜·작성자별로 묶고 상태를 매깁니다. 확실하지 않은 것은 모두 '검토'로 둡니다. */
export function groupChat(rows, { from = '', to = '', modeOf = () => 'builder' } = {}) {
  const m = new Map();
  let prev = {};
  for (const r of rows) {
    if ((from && r.date < from) || (to && r.date > to)) continue;
    const written = studyDateIn(r.message, r.date);
    const english = extractEnglish(r.message), voice = voiceMark(r.message), rest = restMark(r.message);
    // 음성만 따로 올리면 바로 앞 인증의 날짜를 따릅니다.
    const last = prev[r.name];
    const date = written || (voice && !english.length && last?.posted === r.date ? last.date : r.date);
    if (english.length || written) prev = { ...prev, [r.name]: { posted: r.date, date } };
    if (!english.length && !voice && !rest && !selfVoice(r.message)) continue;
    const key = date + '\u001f' + r.name;
    if (!m.has(key)) m.set(key, { date, posted: r.date, name: r.name, set: new Set(), voice: false, self: false, rest: false, night: false });
    const g = m.get(key);
    english.forEach((x) => g.set.add(x));
    g.voice ||= voice; g.self ||= selfVoice(r.message); g.rest ||= rest; g.posted = r.date > g.posted ? r.date : g.posted;
    if (r.time && r.time < '03:00' && !written) g.night = true;
  }
  return [...m.values()].map(({ set, ...g }) => classify({ ...g, sentences: [...set].slice(0, 20) }, modeOf(g.name)))
    .sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name, 'ko'));
}
export function classify(g, mode) {
  const min = minFor(mode), n = g.sentences.length;
  let kind, reason;
  if (g.rest && n < min) { kind = 'rest'; reason = '휴식을 알린 글로 보여요'; }
  else if (n >= min && (g.voice || g.self) && !g.night) { kind = 'ready'; reason = g.voice ? `${n}문장 · 음성 있음` : `${n}문장 · 말하기 본인 확인`; }
  else if (n >= min && g.night) { kind = 'check'; reason = '자정이 지나 올렸어요. 전날 학습인지 확인해 주세요'; }
  else if (n >= min) { kind = 'check'; reason = `${n}문장 · 음성은 확인이 필요해요`; }
  else if (n) { kind = 'check'; reason = `문장 ${n}개만 찾았어요 (목표 ${min}개)`; }
  else { kind = 'check'; reason = '음성만 있고 문장을 찾지 못했어요'; }
  return { ...g, kind, reason };
}
export const inMakeupRange = (studyDate, posted) => studyDate <= posted && posted <= addDays(sundayOf(studyDate), 0);

export function decodeBytes(bytes) {
  let s = new TextDecoder('utf-8').decode(bytes);
  if (s.includes('\ufffd')) { try { const k = new TextDecoder('euc-kr').decode(bytes); if (!k.includes('\ufffd')) s = k; } catch { /* utf-8 결과를 씁니다 */ } }
  return s;
}
