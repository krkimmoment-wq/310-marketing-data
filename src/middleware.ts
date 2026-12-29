// 새 주소(live.momentfit.org)에서는 라이브 신청 화면만 엶. 310 웹의 다른 화면은 첫 주소로 돌려보냄.
// 아래 matcher 때문에 다른 주소(310-marketing-data.vercel.app, 내 PC)에서는 이 파일이 아예 돌지 않음.
import { NextResponse, type NextRequest } from "next/server";

const OPEN = new Set(["/apply", "/apply/calendar", "/api/kakao/login", "/api/kakao/callback", "/favicon.ico"]);
const OPEN_DIRS = ["/apply-live/", "/apply-page/", "/apply-og/"]; // 신청 화면이 쓰는 글꼴·그림·영상

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (OPEN.has(pathname) || OPEN_DIRS.some((d) => pathname.startsWith(d))) return NextResponse.next();
  const url = req.nextUrl.clone();
  if (pathname === "/") {
    url.pathname = "/apply";
    return NextResponse.rewrite(url); // 주소창은 그대로 두고 신청 화면을 보여 줌
  }
  url.pathname = "/";
  url.search = "";
  return NextResponse.redirect(url);
}

// 주소 이름은 config.ts 의 KAKAO_HOSTS 와 같아야 함(Next.js 규칙상 여기에는 글자를 그대로 적어야 함)
export const config = { matcher: [{ source: "/:path*", has: [{ type: "host", value: "live.momentfit.org" }] }] };
