// 라이브 신청 인원 — 사람 수와 센 시각만 돌려줌. 이름·전화번호·회원번호는 읽지도 내보내지도 않음(12/31 박민수 님 승인, 자비스 현황판이 5분마다 읽음).
import { NextResponse } from "next/server";
import { APPLY } from "@/lib/apply/config";
import { createAdminClient } from "@/lib/apply/admin";

export const dynamic = "force-dynamic";

const OPENED = "2026-12-30T14:30:00+09:00"; // 신청 페이지를 알리기 직전. 그 앞의 신청 2건은 우리 시험이라 세지 않음

export async function GET() {
  const fail = () => NextResponse.json({ error: "count" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  try {
    const sb = createAdminClient();
    if (!sb) return fail();
    const { count, error } = await sb
      .from("apply_signups")
      .select("id", { count: "exact", head: true }) // 줄 내용은 받지 않고 개수만
      .eq("event_key", APPLY.eventKey)
      .gte("created_at", OPENED)
      .abortSignal(AbortSignal.timeout(8000));
    if (error || count === null) return fail(); // 못 셌으면 0이나 옛 숫자로 속이지 않음
    // 여러 번 열려도 명단에는 1분에 한 번만 물어봄. 센 시각도 함께 저장되어 옛 숫자가 지금 숫자로 보이지 않음
    return NextResponse.json({ count, at: new Date().toISOString() }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60", "X-Robots-Tag": "noindex, nofollow" } });
  } catch {
    return fail();
  }
}
