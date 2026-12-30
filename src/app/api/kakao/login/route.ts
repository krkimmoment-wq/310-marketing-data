// 카카오 로그인 시작 — 카카오 동의 화면으로 보냄. 키가 없으면 /apply?error=setup 으로 돌려보냄(초안).
import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { ENV_NAMES, kakaoReady, kakaoRedirectUri } from "@/lib/apply/config";

export async function GET(req: NextRequest) {
  if (!kakaoReady()) return NextResponse.redirect(new URL("/apply?error=setup", req.url));
  const state = randomBytes(16).toString("hex");
  const u = new URL("https://kauth.kakao.com/oauth/authorize");
  u.searchParams.set("client_id", process.env[ENV_NAMES.restKey]!);
  u.searchParams.set("redirect_uri", kakaoRedirectUri(req.headers.get("host")));
  u.searchParams.set("response_type", "code");
  u.searchParams.set("state", state);
  const scope = process.env[ENV_NAMES.scopes];
  if (scope) u.searchParams.set("scope", scope);
  const res = NextResponse.redirect(u);
  res.cookies.set("kakao_state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/" });
  res.cookies.delete("apply_ok"); // 새로 로그인하면 앞사람의 완료 확인표를 지움
  return res;
}
