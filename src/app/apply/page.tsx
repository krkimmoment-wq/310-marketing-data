// 카카오 신청 페이지 — 박민수 님 12/17 픽스 시안 1안(공감형). 시안: 310-marketing\디자인시안\신청페이지_20261217\픽스_1안_공감형.png
// 사진 칸은 박민수 님 원본 사진이 올 때까지 회색 칸. 선물·시간은 「추후 안내」. 인원·마감 숫자는 쓰지 않음.
import { APPLY } from "@/lib/apply/config";

export const metadata = { title: "신청 | 310 DIET CLASS", description: "카카오로 1초 만에 신청" };

const ERR: Record<string, string> = {
  setup: "신청 준비 중입니다. 잠시 뒤에 다시 눌러 주세요.",
  denied: "카카오 동의를 취소하셨어요. 다시 신청하려면 아래 버튼을 눌러 주세요.",
  state: "신청 시간이 지났어요. 아래 버튼을 다시 눌러 주세요.",
  token: "카카오 연결이 잘 안 됐어요. 한 번 더 눌러 주세요.",
  profile: "카카오 연결이 잘 안 됐어요. 한 번 더 눌러 주세요.",
  save: "신청 저장 준비 중입니다. 잠시 뒤에 다시 눌러 주세요.",
};

const FIT = ["혼자 하면 자꾸 포기하는 분", "뭐부터 시작할지 막막한 분", "함께 건강한 습관을 만들고 싶은 분"];

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const msg = error ? (ERR[error] ?? ERR.token) : "";
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#FDFAF4] text-[#0F1F3D]" style={{ fontFamily: "system-ui, 'Noto Sans KR', sans-serif" }}>
      <div className="flex-1 px-5 pb-6 pt-7">
        <h1 className="text-[30px] font-black leading-[1.25] tracking-tight">
          혼자 하다 또
          <br />
          <span className="underline decoration-[#4C8DF0] decoration-4 underline-offset-[6px]">실패하셨나요?</span>
        </h1>

        <div className="mt-5 rounded-xl bg-[#184A9F] py-3 text-center text-[22px] font-black text-white">{APPLY.title}</div>

        {/* 사진 자리: 박민수 님 원본 사진이 오면 이 칸을 <img> 로 바꿈 */}
        <div aria-label="사진 자리" className="mt-3 h-36 w-full rounded-xl bg-neutral-300" />

        <div className="mt-3 rounded-xl bg-[#D6E8FF] px-4 py-4 text-center">
          <div className="text-[22px] font-black">{APPLY.date}</div>
          <div className="mt-1 text-[17px]">{APPLY.time} 시작</div>
          <div className="text-[17px]">온라인 · 무료</div>
        </div>

        <h2 className="mt-5 text-[19px] font-black text-[#184A9F]">이런 분께</h2>
        <ul className="mt-2 space-y-1.5 text-[17px] leading-snug">
          {FIT.map((t) => (
            <li key={t} className="flex items-start gap-2.5">
              <span className="mt-[9px] h-2.5 w-2.5 flex-none rounded-full bg-[#184A9F]" aria-hidden />
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#D6E8FF] px-4 py-3.5 text-[17px]">
          <span aria-hidden className="text-2xl">🎁</span>
          <span className="h-6 w-px bg-[#184A9F]/40" aria-hidden />
          <span className="font-black text-[#184A9F]">선물</span>
          <span className="text-[15px]">[추후 안내]</span>
        </div>

        {msg && (
          <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-[16px] text-amber-900">
            {msg}
          </p>
        )}
      </div>

      <div className="sticky bottom-0 bg-[#FDFAF4] px-5 pb-4 pt-2">
        <p className="mb-2 text-center text-[16px] font-bold">카카오로 1초 만에 신청돼요</p>
        <a
          href="/api/kakao/login"
          className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-[#FEE500] text-[18px] font-bold"
          style={{ color: "rgba(0,0,0,0.85)", borderRadius: 12 }}
        >
          <svg width="22" height="21" viewBox="0 0 22 21" aria-hidden>
            <path fill="#000" d="M11 0C4.925 0 0 3.87 0 8.645c0 3.09 2.05 5.8 5.13 7.33l-1.04 3.82a.3.3 0 0 0 .46.33l4.4-2.9c.67.09 1.35.14 2.05.14 6.075 0 11-3.87 11-8.645S17.075 0 11 0Z" />
          </svg>
          카카오 로그인
        </a>
        <p className="mt-1.5 text-center text-[13px] text-neutral-500">
          받는 정보: 이름·전화번호{APPLY.retention ? ` · 보관 기간: ${APPLY.retention}` : ""}
        </p>
      </div>
    </main>
  );
}
