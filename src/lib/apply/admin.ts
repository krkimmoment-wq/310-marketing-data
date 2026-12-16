// 신청 저장 전용 서버 클라이언트 — 서버 전용 키(환경변수 SUPABASE_SERVICE_ROLE_KEY)가 있을 때만 만들어짐. 브라우저 쪽 코드에서는 가져오지 말 것.
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
