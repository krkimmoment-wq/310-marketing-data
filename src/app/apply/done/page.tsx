// 신청 완료 화면 — 12/21 박민수 님 확정: 「카톡으로 안내를 보냈어요」 + 메시지 미리보기 + 작은 「대기방 바로 가기」 글 링크.
// 실제로 발송된 경우(sent)에만 「보냈어요」라고 씀. 발송 전·실패면 대기방 버튼을 크게 보여 줌(거짓 안내 금지).
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { APPLY } from "@/lib/apply/config";
import { readTicket, TICKET_COOKIE, type TicketState } from "@/lib/apply/ticket";

export const metadata = { title: "신청 완료 | 310 DIET CLASS" };
export const dynamic = "force-dynamic";

const FONT = [
  [400, "4Regular"],
  [700, "7Bold"],
  [900, "8ExtraBold"],
]
  .map(([w, f]) => `@font-face{font-family:ApplyP;font-weight:${w};font-display:swap;src:url(/apply-live/Paperlogy-${f}.ttf)}`)
  .join("");

const COPY: Record<TicketState, { title: string; sub: string }> = {
  sent: { title: "카톡으로 안내를 보냈어요", sub: "메시지 속 버튼으로 대기방에 들어와 주세요" },
  saved: { title: "신청이 완료됐어요", sub: "아래 버튼으로 대기방에 먼저 들어와 주세요" },
  again: { title: "이미 신청되어 있어요", sub: "아래 버튼을 눌러 라이브 대기방에 들어와 주세요" },
};

export default async function ApplyDone() {
  // 콜백이 저장에 성공했을 때 넣어 준 서명 쿠키가 있을 때만. 없으면 신청 화면으로.
  const state = readTicket((await cookies()).get(TICKET_COOKIE)?.value);
  if (!state) redirect("/apply");
  const c = COPY[state];
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#FDFAF4] px-5 py-10 text-center break-keep text-[#0F1F3D]" style={{ fontFamily: "ApplyP, system-ui, 'Noto Sans KR', sans-serif" }}>
      {/* 신청 화면과 같은 글꼴 */}
      <style>{FONT}</style>
      <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#BFDDFF]">
        <svg width="50" height="50" viewBox="0 0 56 56" aria-hidden>
          <path d="M10 29l13 13L46 14" fill="none" stroke="#184A9F" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h1 className="mt-6 text-[28px] font-black leading-tight">{c.title}</h1>
      <p className="mt-3 text-[18px] leading-relaxed">{c.sub}</p>

      {state === "sent" ? (
        <>
          <section aria-label="카톡 안내 미리보기" className="mt-7 rounded-2xl bg-[#D6E8FF] p-4 text-left">
            <div className="mb-2 text-[15px] font-bold text-[#184A9F]">이렇게 도착해요</div>
            <div className="rounded-xl bg-white p-4 text-[17px] leading-relaxed">
              {/* 템플릿 140089 원문과 같은 글. 템플릿이 바뀌면 여기도 바꿀 것 */}
              <p className="font-bold">안녕하세요, ○○○님! {APPLY.title} 신청이 완료됐어요 :)</p>
              <p className="mt-3">
                📅 {APPLY.date} {APPLY.time}
              </p>
              <p className="mt-3">라이브 입장 방법은 라이브 대기방에서 미리 알려 드려요. 아래 버튼을 눌러 먼저 들어와 주세요.</p>
              <p className="mt-3">그럼 1월 4일에 뵐게요! 😊</p>
              <p className="mt-3 text-[15px] text-neutral-600">※ 라이브를 신청하신 분께만 보내 드리는 안내예요.</p>
              <div aria-hidden className="mt-4 rounded-lg bg-neutral-100 py-3 text-center font-bold">라이브 대기방 입장하기</div>
            </div>
          </section>
          <p className="mt-6 text-[16px] text-neutral-600">
            카톡이 안 왔나요?{" "}
            <a className="inline-block py-2 font-bold text-[#184A9F] underline underline-offset-4" href={APPLY.coachingRoomUrl} rel="noopener">
              대기방 바로 가기
            </a>
          </p>
        </>
      ) : (
        <>
          <div className="mt-7 rounded-xl bg-[#D6E8FF] px-4 py-5">
            <div className="text-[22px] font-black text-[#184A9F]">{APPLY.title}</div>
            <div className="mt-1 text-[19px] font-bold">
              {APPLY.date} {APPLY.time}
            </div>
          </div>
          <a className="mt-6 flex min-h-14 w-full items-center justify-center rounded-xl bg-[#184A9F] text-[19px] font-black text-white" href={APPLY.coachingRoomUrl} rel="noopener">
            라이브 대기방 입장하기
          </a>
        </>
      )}
    </main>
  );
}
