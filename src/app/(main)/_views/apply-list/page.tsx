// ⑤ 등록·기수 관리 > 라이브 신청자 — 번호는 화면에 띄우지 않고 파일로만 줌
import { lastDownload, listAccess, readSignups } from "@/lib/apply/list";
import ListButtons from "./ListButtons";

const when = (iso: string) =>
  new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });

async function load() {
  try {
    const access = await listAccess();
    if (!access) return "no" as const;
    const [rows, last] = await Promise.all([readSignups(access.admin, 0), lastDownload(access.admin, access.userId)]);
    return { total: rows.length, fresh: last ? rows.filter((r) => r.id > last.last_id).length : rows.length, last };
  } catch {
    return "error" as const;
  }
}

export default async function ApplyListPage() {
  const d = await load();
  return (
    <div className="theme-light min-h-screen p-6 md:p-8 space-y-6 text-slate-100">
      <h1 className="text-2xl md:text-3xl font-black">라이브 신청자 받기</h1>
      {d === "no" ? (
        <p className="jarvis-card p-5">이 계정으로는 받을 수 없습니다. 박민수 님께 말씀해 주세요.</p>
      ) : d === "error" ? (
        <p role="alert" className="jarvis-card p-5">명단을 읽지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>
      ) : (
        <>
          <div className="jarvis-card p-5 space-y-4">
            <p className="text-lg">지금까지 <b>{d.total}명</b>이 신청했습니다.
              {d.last && <> 지난번({when(d.last.created_at)}) 받으신 뒤 새로 신청한 분은 <b>{d.fresh}명</b>입니다.</>}</p>
            <ListButtons hasLast={!!d.last} />
          </div>
          <div className="jarvis-card p-5">
            <h2 className="font-bold text-lg mb-2">받은 뒤 하실 일</h2>
            <ol className="list-decimal pl-5 space-y-1">
              <li>카카오 파트너센터 → 메시지 → 친구 그룹 → 「1/4 무료라이브」를 엽니다.</li>
              <li>「그룹에 친구 추가」에서 받은 파일을 올립니다. 이미 등록된 번호는 「실패」로 세어질 수 있고, 채널 친구가 아닌 분이 있어 「친구수」는 「등록수」보다 적게 나옵니다. 둘 다 괜찮습니다.</li>
              <li>모집 메시지를 보내시기 바로 전에 「전체 받기」를 한 번 더 받아 올리고, 발송 대상 「직접 설정」에서 이 그룹을 「제외」로 고릅니다.</li>
            </ol>
            <p className="mt-3">전화번호가 든 파일입니다. 다른 분께 보내지 마시고, 올리신 뒤에는 지워 주세요.</p>
          </div>
        </>
      )}
    </div>
  );
}
