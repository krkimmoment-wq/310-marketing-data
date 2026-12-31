// 신청자 명단 받기 — 서버 전용. 로그인만으로는 안 되고, apply_list_access 에 적힌 계정만, 적힌 날짜까지만.
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "./admin";
import { APPLY } from "./config";
import type { Signup } from "./listCore";

const OPENED = "2026-12-30T14:30:00+09:00"; // 그 앞의 신청 2건은 우리 시험(api/apply-count 와 같은 기준)
const PAGE = 1000; // 저장소가 한 번에 주는 최대 줄 수

/** 받을 수 있는 분이면 { admin, userId }, 아니면 null */
export async function listAccess() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  const admin = createAdminClient();
  if (!user || !admin) return null;
  const { data, error } = await admin
    .from("apply_list_access").select("user_id").eq("user_id", user.id).gt("until", new Date().toISOString()).maybeSingle();
  return error || !data ? null : { admin, userId: user.id };
}

export async function readSignups(admin: SupabaseClient, afterId: number): Promise<Signup[]> {
  const all: Signup[] = [];
  for (let last = afterId; ; ) {
    const { data, error } = await admin
      .from("apply_signups").select("id, phone_number")
      .eq("event_key", APPLY.eventKey).gte("created_at", OPENED).gt("id", last)
      .order("id").limit(PAGE);
    if (error) throw new Error("read");
    all.push(...(data as Signup[]));
    if (data.length < PAGE) return all;
    last = data[data.length - 1].id;
  }
}

export async function lastDownload(admin: SupabaseClient, userId: string) {
  const { data, error } = await admin
    .from("apply_list_downloads").select("last_id, people, created_at")
    .eq("user_id", userId).eq("event_key", APPLY.eventKey).order("id", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error("log");
  return data as { last_id: number; people: number; created_at: string } | null;
}
