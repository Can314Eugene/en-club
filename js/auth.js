// 깃허브판 첫 화면: 로그인 없이 이름만 적습니다. 기록이 흩어지지 않도록 여는 곳을 먼저 정합니다.
import { $, h, fillEl, btn, api, field, toast } from './core.js';
const wrap = (...k) => fillEl($('gate'), h('div', { class: 'gatecard' }, h('div', { class: 'gatebrand' }, h('span', { class: 'mark' }, 'EN', h('span', {}, '↗')), 'BNI EN Club World'), k));
const ua = navigator.userAgent, home = location.origin + location.pathname;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export async function gate(skip = false) {
  $('shell').classList.add('hidden'); $('gate').classList.remove('hidden');
  if (!skip && /KAKAOTALK/i.test(ua)) return wrap(h('h1', {}, '인터넷 앱에서 열어 주세요'), h('p', {}, '카톡 안에서 쓰면 기록이 다른 곳에 따로 남아요. 아래 버튼을 눌러 사파리나 크롬에서 열어 주세요.'), h('a', { class: 'primary linkbutton', href: 'kakaotalk://web/openExternal?url=' + encodeURIComponent(home) }, '인터넷 앱으로 열기'), h('p', { class: 'muted small-text' }, '열리지 않으면 화면 메뉴에서 ‘다른 브라우저로 열기’를 눌러 주세요.'), btn('여기서 그냥 쓰기', () => gate(true), 'linkbtn'));
  if (!skip && /iPhone|iPad/.test(ua) && !installed()) return wrap(h('h1', {}, '홈 화면에 먼저 추가해 주세요'), h('p', {}, '아이폰은 홈 화면 아이콘으로 열어야 기록이 오래 남아요.'), h('ol', { class: 'simple' }, h('li', {}, '사파리의 공유 버튼 누르기'), h('li', {}, '‘홈 화면에 추가’ 누르기'), h('li', {}, '새로 생긴 EN Club 아이콘으로 열기')), btn('추가하지 않고 시작하기', () => gate(true), 'linkbtn'));
  const name = h('input', { maxlength: 30, required: true, autocomplete: 'nickname', placeholder: '예: 홍길동' }), b = h('button', { class: 'primary big' }, '시작하기');
  wrap(h('h1', {}, '하루 한 번, 영어 한 호흡'), h('p', {}, '빈칸 두 개만 채우면 오늘 영어가 끝나요.'), h('form', { onsubmit: async (e) => { e.preventDefault(); try { await api('POST', '/start', { name: name.value }); navigator.storage?.persist?.().catch(() => {}); location.hash = 'level'; location.reload(); } catch (x) { toast(x.message); } } }, field('카톡 인증에 쓸 이름', name), h('p', { class: 'muted small-text' }, '가입도 비밀번호도 없어요. 기록은 이 기기에만 저장되고 아무 데도 보내지 않아요.'), b));
}
