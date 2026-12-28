// 신청자 명단 → 파일 두 개 (지시 193, 2026-12-28). 이름·번호는 화면에 찍지 않고 줄 수만 찍음. 표는 읽기만 함.
//  ① 친구그룹용_전화번호.csv (전화번호 한 칸)  ② 문자용_이름_전화번호.csv (이름, 전화번호)
// 시험: node scripts/make_list.mjs --sample scripts/make_list.sample.json --event live-20270104
// 실제: node --env-file=.env.local scripts/make_list.mjs --real --event live-20270104 [--from 2026-12-31]
//   --from 은 그날(한국 시각) 0시 뒤 신청만. 신청을 열기 전에 우리가 눌러 본 시험 줄을 빼는 데 씀.
// 저장 자리: 내 PC의 AppData\Local\310_명단_임시 (깃 폴더 밖). 쓰고 나면 그 폴더를 통째로 지움.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const arg = (k) => { const i = process.argv.indexOf("--" + k); return i < 0 ? undefined : process.argv[i + 1] ?? ""; };
const stop = (m) => { console.error("멈춤:", m); process.exit(1); };
const event = arg("event"), from = arg("from"), sample = arg("sample"), real = process.argv.includes("--real");
if (!/^live-\d{8}$/.test(event ?? "")) stop("--event live-날짜8자리 하나를 꼭 적어야 함(시험 묶음은 안 됨)");
if (from !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(from)) stop("--from 은 2026-12-31 꼴");
if (!!sample === real) stop("--sample 파일 또는 --real 가운데 하나만");

async function load() {
  if (sample) return JSON.parse(readFileSync(sample, "utf8"));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY, out = [];
  for (let i = 0; ; i += 1000) { // 한 번에 1,000줄까지만 오므로 나눠 받음
    const q = `select=event_key,kakao_id,name,phone_number,created_at&event_key=eq.${event}&order=created_at,id&offset=${i}&limit=1000`;
    const r = await fetch(`${url}/rest/v1/apply_signups?${q}`, { headers: { apikey: key, Authorization: "Bearer " + key } });
    if (!r.ok) stop("표를 읽지 못함 " + r.status);
    const page = await r.json(); out.push(...page); if (page.length < 1000) return out;
  }
}
// "+82 10-1234-5678" · "010 1234 5678" · "8210…" → 01012345678, 휴대폰 010 여덟 자리가 아니면 null
function phone010(v) {
  let d = String(v).replace(/\D/g, ""); if (d.startsWith("82")) d = d.slice(2).replace(/^0?/, "0");
  return /^010\d{8}$/.test(d) ? d : null;
}
const cut = { "다른 묶음": 0, "시험 줄": 0, "여는 날 전": 0, "빈 번호": 0, "010 모양 아님": 0, "겹친 번호": 0 }, seen = new Set(), keep = [];
const rows = await load();
for (const r of rows) {
  if (r.event_key !== event) { cut[/^test|^event-blank$/.test(r.event_key ?? "") ? "시험 줄" : "다른 묶음"]++; continue; }
  if (/^key-check/.test(r.kakao_id ?? "")) { cut["시험 줄"]++; continue; }
  if (from && new Date(r.created_at) < new Date(from + "T00:00:00+09:00")) { cut["여는 날 전"]++; continue; }
  if (!String(r.phone_number ?? "").trim()) { cut["빈 번호"]++; continue; }
  const p = phone010(r.phone_number); if (!p) { cut["010 모양 아님"]++; continue; }
  if (seen.has(p)) { cut["겹친 번호"]++; continue; }
  seen.add(p); keep.push([r.name ?? "", p]);
}
const cell = (s) => `"${String(s).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`; // 엑셀이 계산식으로 읽지 않게
const dir = sample ? arg("out") ?? stop("--sample 은 --out 폴더도 적어야 함") : join(process.env.LOCALAPPDATA ?? stop("LOCALAPPDATA 없음"), "310_명단_임시");
mkdirSync(dir, { recursive: true });
const save = (n, head, body) => writeFileSync(join(dir, `${event}_${n}.csv`), "\uFEFF" + [head, ...body].join("\r\n") + "\r\n", "utf8");
save("친구그룹용_전화번호", "전화번호", keep.map(([, p]) => p));
save("문자용_이름_전화번호", "이름,전화번호", keep.map(([n, p]) => `${cell(n)},${p}`));
const out = Object.values(cut).reduce((a, b) => a + b, 0);
console.log(`읽은 줄 ${rows.length} · 나온 줄 ${keep.length} · 뺀 줄 ${out} · 이름 빈 줄 ${keep.filter(([n]) => !n).length}`);
console.log("뺀 까닭:", Object.entries(cut).map(([k, v]) => `${k} ${v}`).join(" · "));
if (rows.length !== keep.length + out) stop("줄 수가 안 맞음");
console.log("저장:", dir);
