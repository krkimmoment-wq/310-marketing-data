// 신청 전용 페이지 설정 (초안) — 제목·일시는 정해지면 여기 두 줄만 채웁니다. 비밀값은 여기에 쓰지 않고 환경변수 이름만 정해 둡니다.
export const APPLY = {
  eventKey: process.env.APPLY_EVENT_KEY || "live-20270104", // 신청 묶음 이름(명단 구분용). 환경변수 APPLY_EVENT_KEY 로 바꿀 수 있음
  title: "1/4 록코치 라이브", // 12/17 박민수 님 확정
  date: "2027년 1월 4일(월)",
  time: "저녁 7시 30분", // 12/21 박민수 님 확정(19:30 시작)
  // 캘린더에 넣는 시각(한국 시간). 끝나는 시각은 제안값이라 바뀌면 end 만 고치면 됨
  calendar: { start: "2027-01-04T19:30:00+09:00", end: "2027-01-04T22:30:00+09:00", alarmMinutes: 30 },
  retention: "", // [공란] 개인정보 보관 기간 — 정해지면 채움
  cost: "무료",
  // 기존 비밀 코칭룸 주소: 비틀리 L023(코칭룸2)이 지금 운영 중인 방(open.kakao.com/o/guCd1JXi)으로 감. 환경변수가 있으면 그것이 우선. 새 방은 만들지 않음.
  coachingRoomUrl: process.env.NEXT_PUBLIC_COACHING_ROOM_URL || "https://bit.ly/3VNvvDl",
  channelAddUrl: process.env.NEXT_PUBLIC_KAKAO_CHANNEL_URL ?? "", // 카카오 채널 추가 주소 — 채널 연결 심사 뒤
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

export const kakaoReady = () => !!process.env[ENV_NAMES.restKey] && !!process.env[ENV_NAMES.redirectUri];
