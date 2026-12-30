// 카카오 동의 뒤 돌아오는 곳 — 코드 → 토큰 → 회원번호·이름·전화번호 → 신청 저장 → 완료 화면. 어느 단계든 실패하면 /apply?error=… 로(거짓 완료 금지).
import { NextResponse, type NextRequest } from "next/server";
import { ENV_NAMES, APPLY, kakaoReady, kakaoRedirectUri } from "@/lib/apply/config";
import { createAdminClient } from "@/lib/apply/admin";
import { issueTicket, readTicket, TICKET_COOKIE, ticketMaxAge, ticketReady } from "@/lib/apply/ticket";
import { sendWelcome } from "@/lib/apply/kakaosync";

// 카카오가 응답하지 않거나 연결이 끊기면 null → 서버 오류 화면 대신 안내 글로 돌려보냄
const callKakao = (url: string, init: RequestInit) => fetch(url, { ...init, signal: AbortSignal.timeout(8000) }).catch(() => null);

const back = (req: NextRequest, e: string) => NextResponse.redirect(new URL(`/apply?error=${e}`, req.url));

export async function GET(req: NextRequest) {
  if (!kakaoReady()) return back(req, "setup");
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code) return back(req, "denied"); // 동의 취소 등
  if (!state || state !== req.cookies.get("kakao_state")?.value) {
    // 신청을 마친 분이 친구 추가 화면에서 「뒤로」를 누르면 이 주소가 다시 열림 → 저장이 끝난 확인표가 있으면 오류 대신 완료 창
    if (readTicket(req.cookies.get(TICKET_COOKIE)?.value)) return NextResponse.redirect(new URL("/apply?done=1", req.url));
    return back(req, "state");
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: process.env[ENV_NAMES.restKey]!,
    redirect_uri: kakaoRedirectUri(req.headers.get("host")),
    code,
  });
  const secret = process.env[ENV_NAMES.clientSecret];
  if (secret) body.set("client_secret", secret);
  const tr = await callKakao("https://kauth.kakao.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
    body,
  });
  if (!tr?.ok) return back(req, "token");
  const { access_token } = (await tr.json()) as { access_token?: string };
  if (!access_token) return back(req, "token");

  // 앱은 생일·출생연도도 필수 동의지만(momentfit.net과 같은 앱) 신청에는 쓰지 않으므로 이름·전화번호만 요청함
  const fields = encodeURIComponent(JSON.stringify(["kakao_account.name", "kakao_account.phone_number"]));
  const ur = await callKakao(`https://kapi.kakao.com/v2/user/me?property_keys=${fields}`, { headers: { Authorization: `Bearer ${access_token}` } });
  if (!ur?.ok) return back(req, "profile");
  const me = (await ur.json()) as { id?: number; kakao_account?: { name?: string; phone_number?: string } };
  if (!me.id) return back(req, "profile");

  const sb = createAdminClient(); // 서버 전용 키 — 없으면 저장 못 함(신청자 표는 익명 쓰기 금지)
  if (!sb || !ticketReady()) return back(req, "setup");
  const name = me.kakao_account?.name ?? null;
  const { data, error } = await sb.from("apply_signups").upsert(
    { event_key: APPLY.eventKey, kakao_id: String(me.id), name, phone_number: me.kakao_account?.phone_number ?? null },
    { onConflict: "event_key,kakao_id", ignoreDuplicates: true },
  ).select("id"); // 새로 저장된 줄만 돌아옴 → 이미 신청한 분에게 메시지가 두 번 나가지 않음
  if (error) return back(req, "save"); // 표가 아직 없거나 저장 실패 → 완료로 속이지 않음
  const isNew = (data?.length ?? 0) > 0;
  const sent = isNew ? await sendWelcome(String(me.id), name) : "skipped"; // 발송이 안 돼도 신청은 완료
  const ticket = issueTicket(!isNew ? "again" : sent === "sent" ? "sent" : "saved");
  if (!ticket) return back(req, "setup");
  const res = NextResponse.redirect(new URL("/apply?done=1", req.url)); // 신청 페이지 위에 완료 창이 뜸
  res.cookies.delete("kakao_state");
  res.cookies.set(TICKET_COOKIE, ticket, { httpOnly: true, secure: true, sameSite: "lax", maxAge: ticketMaxAge, path: "/" });
  return res;
}
