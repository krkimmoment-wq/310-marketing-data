// 카카오 1초 신청 페이지 (초안, 로그인 없이 누구나 열림 — (main) 밖). 시안: 검증\요청\1안_신청페이지.html ① 화면.
// 제목·일시는 [공란]: src/lib/apply/config.ts 에서 채움.
import { APPLY } from "@/lib/apply/config";

export const metadata = { title: "신청 | 310 DIET CLASS", description: "카카오로 1초 신청" };

const ERR: Record<string, string> = {
  setup: "신청 준비 중입니다. 잠시 뒤에 다시 눌러 주세요.",
  denied: "카카오 동의를 취소하셨어요. 다시 신청하려면 아래 버튼을 눌러 주세요.",
  state: "신청 시간이 지났어요. 아래 버튼을 다시 눌러 주세요.",
  token: "카카오 연결이 잘 안 됐어요. 한 번 더 눌러 주세요.",
  profile: "카카오 연결이 잘 안 됐어요. 한 번 더 눌러 주세요.",
  save: "신청 저장 준비 중입니다. 잠시 뒤에 다시 눌러 주세요.",
};

const Blank = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded border border-dashed border-neutral-400 bg-neutral-100 px-1.5 py-0.5 text-[13px] text-neutral-500">{children}</span>
);

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const msg = error ? (ERR[error] ?? ERR.token) : "";
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-white text-neutral-900" style={{ fontFamily: "system-ui, 'Noto Sans KR', sans-serif" }}>
      <div className="flex-1 px-4 pb-6 pt-5">
        <div className="text-sm font-black text-[#184A9F]">310 DIET CLASS</div>
        <h1 className="my-2 text-2xl font-black leading-snug">{APPLY.title || <Blank>특강·챌린지 제목 [공란]</Blank>}</h1>
        <div className="flex h-44 items-end rounded-xl bg-gradient-to-br from-[#184A9F] to-[#3d6fd1] p-3 font-bold text-white">록코치와 함께하는 무료 프로그램</div>
        <dl className="my-3 text-sm">
          {[
            ["일시", APPLY.when || <Blank key="w">[공란]</Blank>],
            ["방법", APPLY.how],
            ["비용", APPLY.cost],
          ].map(([k, v]) => (
            <div key={String(k)} className="flex gap-2 border-b border-neutral-200 py-1.5">
              <dt className="w-[70px] flex-none text-neutral-500">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-neutral-600">가입 양식을 따로 쓰지 않고 카카오 버튼 한 번이면 신청이 끝나요.</p>
        <p className="mt-3 text-xs leading-relaxed text-neutral-500">
          받는 정보: 카카오 회원번호·닉네임(심사 뒤 이름·전화번호) · 보관 기간: {APPLY.retention || <Blank>[공란]</Blank>}
        </p>
        {msg && (
          <p role="alert" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            {msg}
          </p>
        )}
      </div>
      <div className="sticky bottom-0 border-t border-neutral-200 bg-white px-4 py-3">
        <a
          href="/api/kakao/login"
          className="flex min-h-[52px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#FEE500] text-[17px] font-bold text-[#191919]"
        >
          💬 카카오로 1초 신청
        </a>
        <p className="mt-1.5 text-center text-xs text-neutral-500">아이디·비밀번호 입력 없음 · 카카오 동의 한 번</p>
      </div>
    </main>
  );
}
