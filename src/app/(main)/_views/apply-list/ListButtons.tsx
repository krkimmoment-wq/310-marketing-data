"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ListButtons({ hasLast }: { hasLast: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function get(mode: "all" | "new") {
    setBusy(true);
    setMsg("파일을 만들고 있습니다.");
    try {
      const r = await fetch("/api/apply-list", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode }) });
      const d = await r.json();
      if (!r.ok) return setMsg(d.error);
      const bad = d.bad ? ` 번호를 알아볼 수 없는 ${d.bad}명은 뺐습니다.` : "";
      if (!d.people) return setMsg(`새로 받을 신청자가 없습니다.${bad}`);
      const at = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(5, 16).replace(/[-:]/g, "").replace(" ", "_");
      const name = `라이브신청자_${mode === "all" ? "전체" : "새신청"}_${d.people}명_${at}.txt`;
      const url = URL.createObjectURL(new Blob([d.text], { type: "text/plain" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setMsg(`${d.people}명을 받았습니다. 다운로드 폴더의 ${name} 파일입니다.${bad}`);
      router.refresh();
    } catch {
      setMsg("연결이 끊겼습니다. 「전체 받기」를 눌러 주세요.");
    } finally {
      setBusy(false);
    }
  }

  const btn = "px-5 py-3 rounded-lg font-bold disabled:opacity-50";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={() => get("all")} className={`${btn} bg-blue-700 text-white`}>전체 받기</button>
        <button type="button" disabled={busy || !hasLast} onClick={() => get("new")} className={`${btn} border border-blue-700 text-blue-800 bg-white`}>지난번 뒤 새 신청자만 받기</button>
      </div>
      <p role="status" className="min-h-6 font-bold text-blue-800">{msg}</p>
    </div>
  );
}
