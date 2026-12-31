// 미리 만들어 둔 목소리 파일을 문장으로 찾는 규칙입니다.
/** 같은 말이면 같은 열쇠. 물음표는 억양이 달라서 남깁니다. */
export const sayKey = (s) => String(s ?? '').normalize('NFKC').replace(/[’‘`]/g, "'").replace(/[“”"]/g, '').toLowerCase().replace(/\s+/g, ' ').trim().replace(/[.!\s]+$/, '');
/** 문장 → 파일 이름(cyrb53) */
export function sayName(s) {
  const k = sayKey(s); let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < k.length; i++) { const c = k.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
/** 여러 문장을 한 문장씩 나눔. 괄호 안의 상황 설명은 읽지 않음 */
export const pieces = (s) => String(s ?? '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().replace(/([.?!]["”]?)\s+(?=["“'A-Z0-9])/g, '$1\n').split('\n').map((x) => x.trim()).filter(Boolean);
/** 모든 문장의 파일이 있을 때만 이름 목록을 돌려줌. 한 문장이라도 없으면 null */
export function sayFiles(s, all, mode = 'mix') { const n = pieces(s).map(sayName), side = (x) => (mode === 'mix' ? (all.partner.has(x) ? 'm' : 'w') : mode); return n.length && n.every((x) => all[side(x)].has(x)) ? n.map((x) => `${side(x)}/${x}`) : null; }
/** 여자: 여자 둘, 남자: 남자 둘, 함께: 내 문장은 여자, 대화 상대와 질문은 남자 */
export const SAY_MODES = [['mix', '함께', '내 문장은 여자, 상대는 남자 목소리'], ['w', '여자', '두 여자 목소리'], ['m', '남자', '두 남자 목소리']];
const BAD = /albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|deranged|hysterical|princess|espeak/i;
/** 휴대폰에 있는 미국 영어 음성 가운데 가장 자연스러운 것. 인터넷으로 글을 보내는 음성은 쓰지 않습니다. */
const LADY = /\b(samantha|ava|zoe|joelle|noelle|allison|susan|aria|jenny|zira|karen|moira|tessa|nicky|female)\b|여성/i, GENT = /\b(evan|nathan|tom|guy|david|mark|daniel|aaron|male)\b|남성/i;
export function bestVoice(list, want = '') {
  const score = (v) => { const n = `${v.name} ${v.voiceURI || ''}`; return (/premium|프리미엄/i.test(n) ? 60 : 0) + (/enhanced|고품질|향상/i.test(n) ? 45 : 0) + (/siri/i.test(n) ? 40 : 0) + (/neural|natural/i.test(n) ? 40 : 0) + (/\b(ava|zoe|evan|nathan|joelle|noelle|allison|susan|tom)\b/i.test(n) ? 25 : 0) + (/samantha/i.test(n) ? 20 : 0) + (/\b(aria|jenny|guy)\b/i.test(n) ? 15 : 0) + (/^en[-_]us/i.test(v.lang) ? 12 : 0) + (want === 'w' && LADY.test(n) || want === 'm' && GENT.test(n) ? 30 : 0) + (v.default ? 1 : 0) - (BAD.test(n) ? 200 : 0); };
  return [...list].filter((v) => /^en/i.test(v.lang) && v.localService).map((v) => [score(v), v]).sort((a, b) => b[0] - a[0]).find(([s]) => s > -100)?.[1] || null;
}
