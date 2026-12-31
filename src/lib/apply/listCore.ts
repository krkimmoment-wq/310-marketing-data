// 라이브 신청자 번호를 카카오 친구 그룹에 올리는 모양으로 바꾸는 계산만(서버·시험 공용, 다른 모듈을 가져오지 않음)
export type Signup = { id: number; phone_number: string | null };

/** 한국 010-0000-0000, 해외 1-0000000000(국가번호 먼저). 알아볼 수 없으면 null */
export function toKakaoPhone(raw: string | null): string | null {
  const t = (raw ?? "").trim();
  const digits = t.replace(/\D/g, "");
  const abroad = /^\+(\d{1,3})[ -]+(.+)$/.exec(t);
  if (abroad && abroad[1] !== "82") {
    const rest = abroad[2].replace(/\D/g, "");
    return rest.length >= 5 && rest.length <= 14 ? `${abroad[1]}-${rest}` : null;
  }
  const kr = t.startsWith("+82") ? "0" + digits.slice(2).replace(/^0/, "") : digits;
  return /^010\d{8}$/.test(kr) ? `${kr.slice(0, 3)}-${kr.slice(3, 7)}-${kr.slice(7)}` : null;
}

export function buildList(rows: Signup[]) {
  const seen = new Set<string>();
  let bad = 0;
  let lastId = 0;
  for (const r of rows) {
    lastId = Math.max(lastId, r.id);
    const p = toKakaoPhone(r.phone_number);
    if (p) seen.add(p);
    else bad++;
  }
  return { lines: [...seen], bad, lastId };
}
