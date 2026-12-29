// 신청 화면(/apply) — 라이브 신청 페이지 B안(12/28 박민수 님 선택)을 그대로 내보냄. 화면 글자는 landing.ts(자동 생성)에 있음.
import { NextResponse, type NextRequest } from "next/server";
import { APPLY } from "@/lib/apply/config";
import { doneDialog } from "@/lib/apply/done";
import { LANDING_HTML } from "@/lib/apply/landing";
import { readTicket, TICKET_COOKIE } from "@/lib/apply/ticket";

const RETRY = "카카오 연결이 잘 안 됐어요. 한 번 더 눌러 주세요.";
const ERR: Record<string, string> = {
  setup: "신청 준비 중입니다. 잠시 뒤에 다시 눌러 주세요.",
  denied: "카카오 동의를 취소하셨어요. 다시 신청하려면 아래 버튼을 눌러 주세요.",
  state: "로그인 시간이 지났어요. 아래 버튼을 다시 눌러 주세요.",
  save: "신청 저장 준비 중입니다. 잠시 뒤에 다시 눌러 주세요.",
};

// 신청 주소는 코칭룸 안에서만 돌리므로 검색에 안 나오게 함(noindex)
const html = (body: string, status = 200) =>
  new NextResponse(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });

// 링크 미리보기(카톡·슬랙). 없으면 본문의 아무 사진이나 걸림
const shareTags = (origin: string) => {
  const { title, desc, image } = APPLY.share;
  const og = { type: "website", title, description: desc, url: `${origin}/apply`, image: origin + image, "image:width": "1200", "image:height": "630" };
  return Object.entries(og).map(([k, v]) => `<meta property="og:${k}" content="${v}">`).join("") + '<meta name="twitter:card" content="summary_large_image">';
};

// 브라우저 탭과 휴대폰 홈 화면에 보이는 모멘트핏 로고(홈페이지 탭 그림을 크기만 줄인 것). 310 웹의 탭 그림은 src/app/favicon.ico 로 따로 있음
const ICONS =
  '<link rel="icon" type="image/png" sizes="32x32" href="/apply-og/icon-32.png">' +
  '<link rel="icon" type="image/png" sizes="192x192" href="/apply-og/icon-192.png">' +
  '<link rel="apple-touch-icon" sizes="180x180" href="/apply-og/icon-180.png">';

export function GET(req: NextRequest) {
  // 제목·선물이 [공란]인 채로 실제 주소에서 열리는 일 막기(내 PC와 미리보기에서는 그대로 보임)
  if (process.env.VERCEL_ENV === "production" && LANDING_HTML.includes("[공란"))
    return html('<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>준비 중</title><p style="font:20px/1.6 sans-serif;text-align:center;margin-top:30vh">신청 페이지를 준비하고 있어요.</p></html>', 503);
  const error = req.nextUrl.searchParams.get("error");
  // 주소에 적힌 글자를 그대로 화면에 넣지 않고, 정해 둔 문장만 보여 줌
  const msg = error ? (Object.hasOwn(ERR, error) ? ERR[error] : RETRY) : "";
  // 완료 창은 저장에 성공했을 때 받은 서명 쿠키가 있을 때만(주소만 적어서는 안 뜸)
  const state = req.nextUrl.searchParams.has("done") ? readTicket(req.cookies.get(TICKET_COOKIE)?.value) : null;
  const dialog = state ? doneDialog(state, req.nextUrl.origin, /KAKAOTALK/i.test(req.headers.get("user-agent") ?? "")) : "";
  return html(LANDING_HTML.replace("</title>", () => `</title>${ICONS}${shareTags(req.nextUrl.origin)}`).replace("<!--알림-->", msg ? `<p class="err" role="alert">${msg}</p>` : "").replace("</body>", () => `${dialog}</body>`));
}
