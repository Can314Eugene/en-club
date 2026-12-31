// 역할극: 미리 써 둔 대화입니다. 회원이 어떤 말로 답해도 이어지게 썼습니다. g는 그 자리에 어울리는 표현 묶음입니다.
const turn = (en, ko, say, ex, g) => ({ en, ko, say, ex, g });
export const PLAYS = [
  { id: 'shop', name: '옷가게', icon: '🛍', who: '점원', intro: '여행 중 옷가게에 들어왔어요.', turns: [
    turn('Hi! Is there anything I can help you with?', '안녕하세요! 도와드릴까요?', '그냥 둘러보는 중이라고 말하기', "I'm just looking around.", ['shop']),
    turn('Of course. That shirt is very popular this week.', '그럼요. 그 셔츠가 이번 주에 아주 인기예요.', '다른 색이 있는지 묻기', 'Do you have this in a different color?', ['shop']),
    turn('Yes, we have it in black and navy.', '네, 검은색과 남색이 있어요.', '값을 묻기', 'How much is this?', ['price']),
    turn("It's forty dollars today.", '오늘은 40달러예요.', '비싸다고 하거나 생각해 보겠다고 말하기', "That's a bit expensive.", ['price', 'think']),
    turn('I understand. I can hold it for you until tonight.', '이해해요. 오늘 밤까지 따로 둘 수 있어요.', '고맙다고 말하기', 'Thank you so much.', ['thanks', 'bye'])] },
  { id: 'cafe', name: '카페', icon: '☕', who: '직원', intro: '뉴욕의 작은 카페예요.', turns: [
    turn('Good morning! What can I get for you?', '좋은 아침이에요! 뭐 드릴까요?', '마실 것 주문하기', 'Can I get a latte, please?', ['cafe']),
    turn('Sure. Is that for here or to go?', '네. 드시고 가세요, 가져가세요?', '여기서 마신다고 말하기', 'For here, please.', ['cafe']),
    turn('Great. Our cookies just came out of the oven.', '좋아요. 쿠키가 방금 나왔어요.', '추천을 묻거나 하나 달라고 하기', 'What do you recommend?', ['table', 'cafe']),
    turn('The lemon one is my favorite. Are you visiting?', '저는 레몬 쿠키를 제일 좋아해요. 여행 오셨어요?', '여행 중이라고 말하기', "I'm here on vacation.", ['airport', 'life']),
    turn("That's nice. I hope you enjoy your stay!", '좋네요. 즐겁게 지내세요!', '인사하기', 'It was nice talking to you.', ['bye', 'thanks'])] },
  { id: 'street', name: '길 찾기', icon: '🌃', who: '지나가던 사람', intro: '런던의 밤거리에서 길을 잃었어요.', turns: [
    turn('Hi, are you okay? You look a little lost.', '괜찮으세요? 길을 잃으신 것 같아요.', '길을 잃었다고 말하기', "I think I'm lost.", ['way', 'help']),
    turn('No problem. Where are you trying to go?', '괜찮아요. 어디로 가세요?', '역에 가는 길 묻기', 'How do I get to the station?', ['way']),
    turn('Go straight and turn left at the bank.', '곧장 가다가 은행에서 왼쪽으로 도세요.', '다시 말해 달라고 하기', 'Could you say that again?', ['again']),
    turn('Sure. Straight, then left at the bank.', '네. 곧장, 그리고 은행에서 왼쪽이요.', '걸어갈 수 있는지 묻기', 'Can I walk there?', ['way', 'transit']),
    turn("It's about ten minutes. You can't miss it.", '10분쯤이에요. 쉽게 찾으실 거예요.', '고맙다고 말하기', "I'm very grateful.", ['thanks'])] },
  { id: 'airport', name: '공항과 호텔', icon: '✈️', who: '직원', intro: '비행기에서 막 내렸어요.', turns: [
    turn('Welcome. What is the purpose of your visit?', '어서 오세요. 방문 목적이 뭐예요?', '휴가라고 말하기', "I'm here on vacation.", ['airport']),
    turn('And how long are you staying?', '얼마나 머무세요?', '며칠인지 말하기', "I'll stay for five days.", ['airport']),
    turn('Thank you. Enjoy your trip. (At the hotel) Good evening!', '감사합니다. 즐거운 여행 되세요. (호텔에서) 안녕하세요!', '예약했다고 말하기', 'I have a reservation.', ['hotel']),
    turn('I found it. Your room will be ready in thirty minutes.', '찾았어요. 방은 30분 뒤에 준비돼요.', '짐을 맡길 수 있는지 묻기', 'Can I leave my bags here?', ['hotel', 'help']),
    turn('Of course. Is there anything else you need?', '그럼요. 더 필요한 것 있으세요?', '근처 좋은 곳 묻기', 'Are there any good places nearby?', ['photo', 'thanks'])] },
  { id: 'network', name: '처음 만난 사업가', icon: '🏢', who: '새로 만난 대표', intro: '모임에서 처음 만난 분이 인사해요.', turns: [
    turn("Hi, I don't think we've met. I'm Sam.", '처음 뵙는 것 같네요. 샘이에요.', '내 일을 소개하기', 'I run my own business.', ['selfwork']),
    turn('That sounds interesting. Who do you usually work with?', '흥미롭네요. 주로 누구와 일하세요?', '누구를 돕는지 말하기', 'We help small companies grow.', ['selfwork']),
    turn('I see. I have a small design studio.', '그렇군요. 저는 작은 디자인 회사를 해요.', '상대의 일을 더 묻기', 'Who are your main customers?', ['askwork']),
    turn('Mostly new restaurants. I always need good partners.', '주로 새로 여는 식당이에요. 늘 좋은 협력사가 필요해요.', '소개해 주겠다고 말하기', 'I know someone who can help.', ['refer']),
    turn('Really? That would be wonderful.', '정말요? 그러면 정말 좋겠어요.', '이어서 연락하겠다고 말하기', "I'll send you the details.", ['followup', 'message', 'bye'])] },
  { id: 'price', name: '가격 이야기', icon: '🤝', who: '고객', intro: '고객이 견적을 보고 전화했어요.', turns: [
    turn('Hello. I looked at your quote.', '안녕하세요. 견적을 봤어요.', '전화해 줘서 고맙다고 말하기', 'Thank you so much.', ['thanks', 'call']),
    turn('Honestly, it is a little higher than I expected.', '솔직히 생각보다 조금 높아요.', '예산을 묻기', "What's your budget?", ['deal']),
    turn('Around three thousand dollars.', '3천 달러쯤이에요.', '가격에 무엇이 들어 있는지 말하기', 'The price includes delivery.', ['deal']),
    turn("Oh, I didn't know that. When can you finish it?", '아, 몰랐어요. 언제 끝나요?', '언제까지 할지 말하기', "I'll finish it by Friday.", ['deadline']),
    turn('That works for me.', '저는 좋아요.', '합의하고 다음 할 일 말하기', "You've got a deal.", ['deal', 'followup'])] },
  { id: 'friend', name: '오랜만에 만난 친구', icon: '🏡', who: '친구', intro: '친구를 1년 만에 만났어요.', turns: [
    turn('Oh my gosh, is that really you?', '세상에, 정말 너야?', '오랜만이라고 인사하기', "It's so good to see you.", ['greet', 'friend']),
    turn('You too! How is everything going?', '나도! 어떻게 지내?', '요즘 어떤지 말하기', "I've been busy with work.", ['life', 'tired']),
    turn('Same here. I started a new job last month.', '나도 그래. 지난달에 새 일을 시작했어.', '맞장구치거나 더 묻기', 'Tell me more about it.', ['listen', 'happy', 'surprise']),
    turn("It's hard, but I'm learning a lot.", '힘들지만 많이 배우고 있어.', '응원하기', 'You can do it.', ['cheer', 'comfort']),
    turn('Thanks. We should do this more often.', '고마워. 우리 더 자주 보자.', '다음에 만나자고 하기', "Let's grab a coffee.", ['plan', 'bye', 'casual'])] },
];
export const MODES = [{ id: 'listen', name: '듣기', does: '대화를 처음부터 끝까지 들어요.' }, { id: 'shadow', name: '따라 말하기', does: '한 문장씩 듣고 바로 따라 해요.' }, { id: 'hint', name: '힌트', does: '우리말과 내 문장을 보며 답해요.' }, { id: 'real', name: '실전', does: '글자 없이 소리만 듣고 답해요.' }];
