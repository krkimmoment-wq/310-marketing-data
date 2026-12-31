// 라이브 신청자 번호 파일 — 허락된 계정에만. 누가 언제 몇 명을 받았는지 먼저 적고, 못 적으면 주지 않음.
import { NextResponse } from "next/server";
import { APPLY } from "@/lib/apply/config";
import { lastDownload, listAccess, readSignups } from "@/lib/apply/list";
import { buildList } from "@/lib/apply/listCore";

export const dynamic = "force-dynamic";
const HEAD = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: HEAD });

export async function POST(req: Request) {
  try {
    // 다른 사이트가 몰래 부르지 못하게
    if (req.headers.get("sec-fetch-site") !== "same-origin") return fail(403, "이 화면에서만 받을 수 있습니다.");
    const access = await listAccess();
    if (!access) return fail(403, "받을 수 있는 계정이 아니거나 기간이 끝났습니다.");
    const { admin, userId } = access;
    const mode = (await req.json().catch(() => null))?.mode === "new" ? "new" : "all";
    const from = mode === "new" ? (await lastDownload(admin, userId))?.last_id ?? 0 : 0;
    const { lines, bad, lastId } = buildList(await readSignups(admin, from));
    if (!lines.length) return NextResponse.json({ people: 0, bad }, { headers: HEAD });
    const { error } = await admin.from("apply_list_downloads")
      .insert({ user_id: userId, event_key: APPLY.eventKey, mode, people: lines.length, last_id: Math.max(lastId, from) });
    if (error) return fail(503, "받은 기록을 남기지 못해 멈췄습니다. 잠시 뒤 다시 눌러 주세요.");
    return NextResponse.json({ people: lines.length, bad, text: lines.join("\r\n") }, { headers: HEAD });
  } catch {
    return fail(503, "명단을 읽지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
  }
}
