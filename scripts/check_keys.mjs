// 새 저장소 열쇠 확인(값·회원 자료는 찍지 않음). 실행: node --env-file=.env.local scripts/check_keys.mjs
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, pub = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, sec = process.env.SUPABASE_SERVICE_ROLE_KEY;
const say = (n, ok, more = "") => console.log(ok ? "통과" : "실패", "|", n, more);
console.log("공개용 새 방식:", pub?.startsWith("sb_publishable_"), "/ 서버용 새 방식:", sec?.startsWith("sb_secret_"));
const sb = createClient(url, sec, { auth: { persistSession: false } });
const row = { event_key: "test-20261228-key", kakao_id: process.argv[2] ?? "key-check", name: null, phone_number: null };
const opt = { onConflict: "event_key,kakao_id", ignoreDuplicates: true };
const w = await sb.from("apply_signups").upsert(row, opt).select("id");
say("신청 저장(페이지와 같은 방식)", !w.error, w.error ? w.error.code ?? w.error.message : "");
const c = await sb.from("apply_signups").select("id", { count: "exact", head: true }).eq("event_key", row.event_key).eq("kakao_id", row.kakao_id);
say("저장된 시험 줄", c.count === 1, `${c.count}줄`);
const a = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: pub } });
say("공개용 열쇠로 로그인 서버 응답", a.ok, String(a.status));
const r = await fetch(`${url}/rest/v1/cohorts?select=id&limit=1`, { headers: { apikey: pub } });
say("공개용 열쇠로 웹 자료 요청", r.ok, String(r.status));
const x = await fetch(`${url}/rest/v1/apply_signups?select=id&limit=1`, { headers: { apikey: pub } });
const xb = x.ok ? (await x.json()).length : 0;
say("공개용 열쇠로는 신청자 명단이 안 보임", !x.ok || xb === 0, String(x.status));
const t = Object.fromEntries(readFileSync("../310-marketing/scripts/credentials/supabase.txt", "utf8").split(/\r?\n/).filter(l => l.includes("=")).map(l => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]));
const s = await fetch(`${t.URL}/rest/v1/cohorts?select=id&limit=1`, { headers: { apikey: t.SERVICE_ROLE_KEY, Authorization: "Bearer " + t.SERVICE_ROLE_KEY } });
say("자동 작업 파일의 열쇠", s.ok, String(s.status));

// 옛 열쇠가 정말 막혔는지(값은 찍지 않음). 자료는 줄 수만 물음
if (process.argv[3]) {
  const old = Object.fromEntries(readFileSync(process.argv[3], "utf8").split(/\r?\n/).filter(l => l.includes("=")).map(l => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]));
  const o = old.SUPABASE_SERVICE_ROLE_KEY, q = `${url}/rest/v1/apply_signups?select=id&limit=0`;
  const a1 = await fetch(q, { headers: { apikey: o, Authorization: "Bearer " + o } });
  say("옛 서버용 열쇠 거절됨", a1.status === 401, String(a1.status));
  const a2 = await fetch(q, { method: "HEAD", headers: { apikey: pub, Authorization: "Bearer " + o, Prefer: "count=exact" } });
  say("옛 서버용 열쇠를 공개용과 섞어 써도 거절됨", a2.status === 401 || a2.status === 403, String(a2.status));
}
