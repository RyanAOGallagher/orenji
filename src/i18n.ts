export type Lang = 'en' | 'ko';

const saved = localStorage.getItem('lang');
export const lang: Lang =
  saved === 'en' || saved === 'ko' ? saved : navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en';
document.documentElement.lang = lang;

// ponytail: switching reloads the page instead of threading a context through every screen.
export const setLang = (l: Lang) => {
  localStorage.setItem('lang', l);
  location.reload();
};

const EN = {
  // Home
  tagline: 'Draw anything around the orange. The AI tells you how big it really is.',
  play: 'Play!',
  biggest: 'Biggest oranges',
  // Draw screen
  titleA: 'How big is ',
  titleYour: 'your',
  titleB: ' orange?',
  home: 'Orenji home',
  leaderboard: 'Leaderboard',
  canvas: 'Drawing canvas with a movable orange',
  pen: 'Pen colour',
  undo: 'Undo',
  clear: 'Clear',
  measure: 'Measure!',
  measuring: 'Measuring…',
  noConnection: 'Could not reach the judge. Check your connection and try again.',
  signInFailed: 'Sign-in failed. Reload and try again.',
  stumped: 'The judge is stumped right now. Try again in a moment.',
  clearQ: 'Clear your drawing?',
  clearWarn: "This can't be undone.",
  keepIt: 'Keep it',
  // Result card
  yourOrangeIs: 'Your orange is',
  nameLabel: 'Your name on the leaderboard',
  saveName: 'Save name',
  saving: 'Saving…',
  drawAgain: 'Draw again!',
  seeLeaderboard: 'See the leaderboard',
  rank: (n: number, of: number) => `#${n} of ${of} on the leaderboard`,
  loadMore: 'Load more',
  // Leaderboard
  loadFailed: "Couldn't load the leaderboard. Try again in a moment.",
  empty: 'No oranges yet. Be the first.',
  close: 'Close',
  drawingOf: (nick: string) => `${nick}'s drawing`,
  viewDrawing: (nick: string) => `View ${nick}'s drawing`,
  // Loading
  measuringYours: 'Measuring your orange…',
  orangeFact: 'Orange fact',
  facts: [
    'Oranges are technically berries, botanically speaking.',
    'There are over 600 varieties of orange in the world.',
    'An orange tree can keep producing fruit for over 100 years.',
    'Brazil grows more oranges than any other country.',
    'Gram for gram, orange peel has more vitamin C than the fruit.',
    'The orange is a cross between a pomelo and a mandarin.',
    'The colour orange was named after the fruit, not the other way round.',
    'In the tropics, ripe oranges can stay green on the outside.',
    'Navel oranges are seedless, so every tree is grown from a cutting.',
    'Columbus brought orange seeds to the Americas in 1493.',
  ],
  // Info
  infoLabel: 'How to play and about',
  howToPlay: 'How to play',
  steps: [
    'Drag the orange anywhere, then draw things around it.',
    'The AI works out how big your orange really is from what you drew.',
    'Make it as big (or tiny) as you can and top the leaderboard.',
  ],
  about: 'About',
  aboutText:
    'Inspired by the Korean drinking game 오렌지 게임 (the orange game). Everyone sings “o-ren-ji” and mimes an orange, then passes it on, and each person has to make it bigger. Whoever can’t, drinks. Here an AI judges how big your orange really is.',
  letsDraw: "Let's draw",
  // Share card
  playOnPhone: 'Play on your phone',
  scan: 'Scan to draw your own orange',
  qrAlt: 'QR code for orenji-game.vercel.app',
  // Language switch: shows the language you'd switch to
  switchTo: '한',
  switchLabel: '한국어로 보기',
};

const KO: typeof EN = {
  tagline: '오렌지 주변에 아무거나 그려 보세요. AI가 오렌지가 실제로 얼마나 큰지 알려 줘요.',
  play: '시작!',
  biggest: '가장 큰 오렌지',
  titleA: '',
  titleYour: '내',
  titleB: ' 오렌지는 얼마나 클까?',
  home: '오렌지 홈',
  leaderboard: '리더보드',
  canvas: '오렌지를 옮길 수 있는 그림판',
  pen: '펜 색',
  undo: '되돌리기',
  clear: '지우기',
  measure: '재 보기!',
  measuring: '재는 중…',
  noConnection: '심사위원에게 연결할 수 없어요. 인터넷 연결을 확인하고 다시 시도해 주세요.',
  signInFailed: '로그인에 실패했어요. 새로고침한 뒤 다시 시도해 주세요.',
  stumped: '심사위원이 지금 고민에 빠졌어요. 잠시 후 다시 시도해 주세요.',
  clearQ: '그림을 지울까요?',
  clearWarn: '되돌릴 수 없어요.',
  keepIt: '그대로 두기',
  yourOrangeIs: '내 오렌지 크기는',
  nameLabel: '리더보드에 표시될 이름',
  saveName: '이름 저장',
  saving: '저장 중…',
  drawAgain: '다시 그리기!',
  seeLeaderboard: '리더보드 보기',
  rank: (n, of) => `리더보드 ${of}개 중 ${n}위`,
  loadMore: '더 보기',
  loadFailed: '리더보드를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
  empty: '아직 오렌지가 없어요. 첫 번째가 되어 보세요!',
  close: '닫기',
  drawingOf: (nick) => `${nick}의 그림`,
  viewDrawing: (nick) => `${nick}의 그림 보기`,
  measuringYours: '오렌지 크기를 재는 중…',
  orangeFact: '오렌지 상식',
  facts: [
    '오렌지는 식물학적으로 따지면 베리(장과)의 일종이에요.',
    '세계에는 600가지가 넘는 오렌지 품종이 있어요.',
    '오렌지 나무는 100년 넘게 열매를 맺을 수 있어요.',
    '브라질은 세계에서 오렌지를 가장 많이 재배하는 나라예요.',
    '같은 무게로 비교하면 오렌지 껍질에 과육보다 비타민 C가 더 많아요.',
    '오렌지는 포멜로와 만다린의 교잡종이에요.',
    '영어의 색 이름 orange는 과일 이름에서 나왔어요. 그 반대가 아니에요.',
    '열대 지방에서는 다 익은 오렌지도 겉이 초록색일 수 있어요.',
    '네이블 오렌지는 씨가 없어서 모든 나무를 꺾꽂이로 키워요.',
    '콜럼버스가 1493년에 오렌지 씨앗을 아메리카 대륙에 가져갔어요.',
  ],
  infoLabel: '게임 방법과 소개',
  howToPlay: '게임 방법',
  steps: [
    '오렌지를 원하는 곳으로 옮긴 다음, 주변에 아무거나 그려 보세요.',
    'AI가 그림을 보고 오렌지가 실제로 얼마나 큰지 계산해요.',
    '최대한 크게(또는 작게!) 만들어서 리더보드 1등에 도전하세요.',
  ],
  about: '소개',
  aboutText:
    '한국의 술자리 게임 “오렌지 게임”에서 영감을 받았어요. 다 같이 “오렌지”를 외치며 손으로 오렌지를 만들어 다음 사람에게 넘기는데, 받는 사람은 더 크게 만들어야 해요. 못 하면 마시기! 여기서는 AI가 내 오렌지가 실제로 얼마나 큰지 판정해요.',
  letsDraw: '그리러 가기',
  playOnPhone: '휴대폰으로 플레이',
  scan: '스캔해서 나만의 오렌지를 그려 보세요',
  qrAlt: 'orenji-game.vercel.app QR 코드',
  switchTo: 'EN',
  switchLabel: 'View in English',
};

export const t = lang === 'ko' ? KO : EN;
