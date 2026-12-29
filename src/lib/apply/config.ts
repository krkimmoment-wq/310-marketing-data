// 신청 전용 페이지 설정 (초안) — 제목·일시는 정해지면 여기 두 줄만 채웁니다. 비밀값은 여기에 쓰지 않고 환경변수 이름만 정해 둡니다.
export const APPLY = {
  eventKey: process.env.APPLY_EVENT_KEY || "live-20270104", // 신청 묶음 이름(명단 구분용). 환경변수 APPLY_EVENT_KEY 로 바꿀 수 있음
  title: "1/4 록코치 라이브", // 12/17 박민수 님 확정
  date: "2027년 1월 4일(월)",
  time: "저녁 7시 30분", // 12/21 박민수 님 확정(19:30 시작)
  // 캘린더에 넣는 시각(한국 시간). 끝나는 시각은 제안값이라 바뀌면 end 만 고치면 됨
  calendar: { start: "2027-01-04T19:30:00+09:00", end: "2027-01-04T21:30:00+09:00", alarmMinutes: 30 },
  retention: "", // [공란] 개인정보 보관 기간 — 정해지면 채움
  cost: "무료",
  channelName: "모멘트핏 록코치",
  // 라이브 주소를 받을 카카오톡 채널(@momentfit_rok) 추가 주소. 라이브 주소는 신청한 분께만 이 채널로 보냄(12/28 박민수 님)
  channelAddUrl: "https://pf.kakao.com/_NGtpG/friend",
  channelChatUrl: "https://pf.kakao.com/_NGtpG/chat", // 채널 채팅. 여기에 「라이브」를 남긴 분께 라이브 주소를 보냄(12/29 박민수 님)
  // 신청 뒤 들어갈 방(기존 비밀 코칭룸). 방이 정해지면 주소를 채움. 비어 있으면 버튼이 안 나옴
  room: { label: "라이브 대기방 입장하기", url: "https://open.kakao.com/o/guCd1JXi" },
  // 링크를 보냈을 때 보이는 제목·설명·그림(1200x630)
  share: { title: "록코치 무료 라이브 신청 | 1월 4일(월) 저녁 7시 30분", desc: "40대 이후 3개월 -10kg, 3년째 유지하는 다이어트 졸업의 2가지 공식", image: "/apply-og/b.jpg" },
};

// 신청 완료 창 글(12/29 확정). \n 은 줄 바꿈. 캘린더 메모 글은 calendar.ts 에 따로 있음
export const DONE = {
  title: "신청이 완료됐어요",
  titleAgain: "이미 신청되어 있어요",
  sent: "카톡으로 안내를 보냈어요.", // 카톡이 실제로 나간 분께만 보임
  again: "「라이브」를 아직 남기지 않으셨으면\n아래에서 남겨 주세요.", // 이미 신청한 분께만 보임
  live: {
    title: "라이브 주소 받기",
    text: `카카오톡 채널 「${APPLY.channelName}」를 추가하고\n채팅에 「라이브」라고 남기신 분께\n라이브 주소를 보내 드립니다.`,
    add: "채널 추가하기",
    how: "채팅방이 열리면 맨\u00a0아래 칸에\n「라이브」 세\u00a0글자만 보내 주세요", // \u00a0 는 두 줄로 갈라지지 않는 빈칸
    word: "라이브", // 그림에 적히는 글자이면서 2번 버튼을 누르면 복사되는 글자
    wordAlt: "글 쓰는 칸에 「라이브」를 적고 옆의 보내기를 누르는 그림",
    arrived: "「무엇을 도와드릴까요?」가 보이면\n맞게 들어오신 겁니다", // 카카오가 채팅방에 자동으로 넣는 인사말(우리가 못 바꿈)
    chat: "채팅에 「라이브」 남기기",
    paste: "「라이브」가 복사되어 있으면\n붙여 넣으셔도 됩니다", // 복사가 안 되는 휴대폰도 있어 단정하지 않음
    note: "채널을 이미 추가하셨어도\n「라이브」는 남겨 주세요.",
  },
  room: { title: "라이브 대기방", text: "1월 4일 라이브를 함께 기다리는\n카카오톡 오픈채팅방입니다." },
  gift: "선물도 준비했습니다.\n라이브에서 공개합니다.",
};

// 환경변수 이름(값은 박민수 님이 Vercel/로컬에 직접 넣음. 없으면 해당 기능만 건너뜀)
export const ENV_NAMES = {
  restKey: "KAKAO_REST_API_KEY", // 카카오 로그인 REST 키
  clientSecret: "KAKAO_CLIENT_SECRET", // (선택) 클라이언트 시크릿
  redirectUri: "KAKAO_REDIRECT_URI", // 예: https://(새 주소)/api/kakao/callback
  scopes: "KAKAO_SCOPES", // (선택) 동의 항목, 예: profile_nickname (이름·전화번호는 비즈 심사 뒤)
  adminKey: "KAKAO_ADMIN_KEY", // 카카오싱크 메시지 발송용 어드민 키(서버 전용, 브라우저 노출 금지)
  syncSend: "KAKAO_SYNC_SEND", // "on" 일 때만 실제 발송(1명당 10원). 없으면 발송 건너뜀
  dbServerKey: "SUPABASE_SERVICE_ROLE_KEY", // 신청 저장 전용 서버 키(브라우저 노출 금지)
  cookieSecret: "APPLY_COOKIE_SECRET", // 완료 화면 확인 쿠키 서명용 임의 문자열
} as const;

// 카카오싱크 메시지(유료, 1명당 10원) — 템플릿 140089 「1/4 록코치 라이브 신청 완료」
export const SYNC = {
  channelPublicId: "_NGtpG", // @momentfit_rok
  templateId: "140089",
  linkDomain: "https://open.kakao.com", // 버튼 주소 = 도메인/경로. 기존 코칭룸2
  linkPath: "o/guCd1JXi",
};

// 카카오 로그인이 끝나고 돌아올 주소. 로그인을 시작한 주소가 아래 두 곳이면 그 주소로, 아니면 환경변수 값으로 돌아옴.
// 로그인을 시작할 때와 토큰을 받을 때 같은 값이어야 해서 두 곳 모두 이 함수를 씀. 두 주소 모두 카카오 개발자 화면에 등록되어 있어야 함.
const KAKAO_HOSTS = ["310-marketing-data.vercel.app", "live.momentfit.org"];
export const kakaoRedirectUri = (host: string | null) =>
  host && KAKAO_HOSTS.includes(host) ? `https://${host}/api/kakao/callback` : process.env[ENV_NAMES.redirectUri]!;

export const kakaoReady = () => !!process.env[ENV_NAMES.restKey] && !!process.env[ENV_NAMES.redirectUri];
