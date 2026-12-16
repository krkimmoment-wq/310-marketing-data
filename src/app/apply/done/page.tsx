// 신청 완료 화면 (초안) — 버튼 3개: 캘린더 · 비밀 코칭룸 · 채널 추가. 주소가 아직 없는 버튼은 숨김(환경변수로 채움).
import { APPLY } from "@/lib/apply/config";

export const metadata = { title: "신청 완료 | 310 DIET CLASS" };

const btn = "mt-2 flex min-h-12 w-full items-center justify-center rounded-xl border border-neutral-300 text-[15px] font-medium text-neutral-900";

export default function ApplyDone() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-white px-4 py-8 text-center text-neutral-900" style={{ fontFamily: "system-ui, 'Noto Sans KR', sans-serif" }}>
      <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">✓</div>
      <h1 className="text-[22px] font-black">신청이 완료됐어요!</h1>
      <p className="mt-2 text-sm text-neutral-600">아래 버튼으로 알림과 사전 안내를 챙겨 주세요.</p>
      <div className="mt-4">
        {/* 캘린더 파일(.ics)은 일시가 정해진 뒤에 만듦 — 지금은 닫힌 버튼 */}
        <div className={`${btn} bg-white text-neutral-400`}>📅 캘린더에 넣기 — 일시가 정해지면 열려요</div>
        {APPLY.coachingRoomUrl && (
          <a className={btn} href={APPLY.coachingRoomUrl} rel="noopener">💬 비밀 코칭룸 입장 (사전 안내)</a>
        )}
        {APPLY.channelAddUrl ? (
          <a className={`${btn} border-0 bg-[#FEE500] font-bold`} href={APPLY.channelAddUrl} rel="noopener">채널 추가하기 (웰컴메시지 1통, 무료)</a>
        ) : (
          <div className={`${btn} border-0 bg-neutral-100 !text-neutral-400`}>채널 추가하기 — 채널 연결 심사 뒤에 열려요</div>
        )}
      </div>
    </main>
  );
}
