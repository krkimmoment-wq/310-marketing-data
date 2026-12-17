// 신청 완료 화면 — 박민수 님 12/17 픽스 시안 1안(공감형) 오른쪽 화면.
// 캘린더: 시간 미정이라 하루(종일) 일정 구글 캘린더 링크. 대기방 주소는 NEXT_PUBLIC_COACHING_ROOM_URL(없으면 config 기본값).
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { APPLY } from "@/lib/apply/config";
import { TICKET_COOKIE, verifyTicket } from "@/lib/apply/ticket";

export const metadata = { title: "신청 완료 | 310 DIET CLASS" };
export const dynamic = "force-dynamic";

const CAL_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(APPLY.title)}` +
  "&dates=20270104/20270105" + // 종일 일정(끝 날짜는 다음 날)
  `&details=${encodeURIComponent("시간은 추후 안내드려요. 라이브 30분 전에 대기방에서 입장 링크를 알려 드려요.")}`;

export default async function ApplyDone() {
  // 콜백이 저장에 성공했을 때 넣어 준 서명 쿠키가 있을 때만 「신청 완료」. 없으면 신청 화면으로.
  const jar = await cookies();
  if (!verifyTicket(jar.get(TICKET_COOKIE)?.value)) redirect("/apply");
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#FDFAF4] px-5 py-10 text-center text-[#0F1F3D]" style={{ fontFamily: "system-ui, 'Noto Sans KR', sans-serif" }}>
      <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#BFDDFF]">
        <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden>
          <path d="M10 29l13 13L46 14" fill="none" stroke="#184A9F" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h1 className="mt-6 text-[28px] font-black">신청이 완료됐어요!</h1>

      <div className="mt-6 rounded-xl bg-[#D6E8FF] px-4 py-5">
        <div className="text-[22px] font-black text-[#184A9F]">{APPLY.title}</div>
        <div className="mt-1 text-[19px] font-bold">2027년 1월 4일(월)</div>
      </div>

      <div className="mt-6">
        {APPLY.coachingRoomUrl && (
          <a className="flex min-h-14 w-full items-center justify-center rounded-xl bg-[#184A9F] text-[19px] font-black text-white" href={APPLY.coachingRoomUrl} rel="noopener">
            라이브 대기방 입장하기
          </a>
        )}
        <a
          className="mt-3 flex min-h-14 w-full items-center justify-center rounded-xl border-2 border-[#184A9F] text-[19px] font-black text-[#184A9F]"
          href={CAL_URL}
          target="_blank"
          rel="noopener"
        >
          캘린더에 넣기
        </a>
      </div>

      <p className="mt-5 text-[16px] leading-relaxed text-neutral-600">라이브 30분 전에 대기방에서 입장 링크를 알려 드려요</p>
    </main>
  );
}
