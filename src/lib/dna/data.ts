import weekly from "./weekly.json";
import shorts from "./shorts.json"; // 쇼츠 주제 값(지난 90일) — 310-marketing scripts/shorts_topic_web.py 가 만듦
type ShortsVideo = { topic: string; views: string; subs: number; rate: string; base: string; ratio: string; judge: string };
const SV = shorts.videos as Record<string, ShortsVideo>;
const NONE: ShortsVideo = { topic: "모름", views: "-", subs: 0, rate: "", base: "", ratio: "", judge: "자료 없음" };
const vcard = (id: string, title: string) => { const v = SV[id] ?? NONE; return [id, title, v.views, v.topic, v] as const; };
const W = weekly.windows[0] as { from: string; to: string; clicks: number; payments: number; per100: number };
// 마케팅 DNA 숫자 한 곳 — 다음 판부터 이 파일(또는 Supabase에서 읽은 값)만 바꾸면 화면이 바뀝니다. (12/15 첫 판 숫자는 시안 v2 그대로)
export const DNA = {
reg:53,
goal:120,
basis:"현원 기준(출입금대장 12/15 · 웹 DB와 같음)",
legs:[['유튜브','웹에 있음','ok'],['비틀리','웹에 있음','ok'],['등록(웹 DB)','웹에 있음','ok'],['카카오','손 입력 12/14','mid'],['광고비','손 입력','mid'],['커뮤니티','칩만','mid'],['PostHog 퍼널','손으로 읽음','mid'],['이지페이 결제','손으로 읽음','mid'],['결제 경로','없음','no'],['인스타','없음','no'],['시장','없음','no'],['고객 목소리','없음','no']],
bars:shorts.bars,shortsMedian:shorts.median,shortsDay:shorts.asOf.slice(5).replace("-","/"),
laws:[['o','카카오 1:1로 부른 사람이 가장 많이 산다 (100클릭당 2.0, 단체 0.7·커뮤니티 0.6)','이번 기간에 1:1 발송함'],['x','후기를 본 사람은 결제화면에 3.7배 더 간다 (11.6% vs 3.1%)','상세에서 후기 본 사람이 적음'],['x','두 번 이상 온 사람이 산다 (2일 이상 15% vs 1일 2.7%)','카카오 중간 안내 2통(15기 4통)'],['x','결제자 대부분이 할부 (승인 6명 중 5명)','모집 글에 할부 월액 안내 없음'],['x','휴대폰은 결제화면까지 못 간다 (3.3% vs PC 14%)','상세 첫 화면 그대로(실험 보류)']],
pts:[['상세 방문',987],['신청 클릭',119],['결제화면',38],['결제',9]],
steps:[['상세 방문',987,'868명 이탈 · 88%','첫 화면에서 대부분 나감 (스크롤 중앙값 10%)'],['신청 클릭',119,'86명 멈춤 · 로그인 창 (추정)','신청 누른 비회원은 로그인 창부터 뜸'],['결제화면',38,'약 30명 버튼 안 누름','카드 시도 7명(이지페이), 1명은 할부 거절 4회'],['결제',9,'등록 9명 (웹 DB · 12/15 1명 포함)','12/12~14만 보면 8명 · 카드 승인 6 중 5명 할부']],
basisShort:'대장 12/15',per100label:'100클릭당 결제 · 2차 얼리버드 3일',per100auto:'자동',per100:W.per100.toFixed(2),per100note:`슈퍼EB 1.06 → 2차EB ${W.per100.toFixed(2)}`,per100small:`클릭 ${W.clicks.toLocaleString('en-US')} → 결제 ${W.payments} · 매주 월요일 자동`,weekly,
vc:[vcard('YYQiYPUj3Q0','셀룰라이트, 마사지보다 이게 먼저입니다'),vcard('8xfUhx0F7No','딱 10초! 허리 속부터 뻥 뚫립니다'),vcard('j1WTsNgtJkI','출렁이는 팔뚝, 살 빼도 해결 안된다면?'),vcard('ITvWbcJWBAE',"'이 각도'면 팔 뒤쪽 지글지글 바로 탑니다.")],
todo:[[1,'카카오 1:1로 먼저 말 걸기','1:1 링크','2.0 vs 0.7','100클릭당 등록 · 1:1은 이미 문의한 분(2명) · 대상 다름','함'],[0,'후기 보여 주기','상세 첫 화면에 후기 영상','11.6% vs 3.1%','결제화면 · 본 vs 안 본 · 원래 의향 차이일 수 있음','아직'],[0,'두 번 오게 하기','중간 카톡 한 통 더','15% vs 2.7%','결제화면 · 2일+ vs 하루','아직'],[0,'할부 월 금액 적기','가격 옆에 월 ○만원','6명 중 5명','카드 결제자 중 할부','아직'],[0,'휴대폰 첫 화면 손보기','실험 보류 중','3.3% vs 14%','결제화면 · 휴대폰 vs PC','보류']],
plat:[
 {n:'카카오',c:978,cn:'단체 510 · 바디리셋 단톡 443 · 1:1 25',v:518,pay:20,rev:21,route:'1:1 2.0(2명) · 단체 0.7 · 바디리셋 0.1',ex:'카톡 발송 12/12 5,670건 · 12/14 5,806건 (파트너센터 전체 클릭 295 · 219)'},
 {n:'유튜브',c:181,cn:'커뮤니티 글 링크(L026)만',v:332,pay:9,rev:10,route:'커뮤니티 0.6',ex:'2차EB 기간 영상 2편 1.8만회(16기 3편 97만회)'},
 {n:'인스타',c:56,cn:'프로필 39+ · 스토리 17',v:64,pay:1,rev:6,route:'경로 이름 없음 → 못 셈',ex:'인스타 링크는 결제 경로와 짝이 없음'}]
};
