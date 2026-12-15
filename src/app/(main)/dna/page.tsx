// ⑥ 마케팅 DNA — 시안 v2(블랙·실버 관제실 링 → 결제 퍼널 도시)를 그대로 보여 주는 화면.
// 화면 틀: src/lib/dna/template.json · 숫자: src/lib/dna/data.ts (한 곳). 3D는 three.js 0.187을 CDN에서 불러오며 설치 없음.
// 로그인한 사람만 볼 수 있게 public 폴더가 아니라 이 페이지 안(iframe srcDoc)에 넣음.
import TabShell from "@/components/TabShell";
import { MENUS } from "@/lib/nav";
import template from "@/lib/dna/template.json";
import { DNA } from "@/lib/dna/data";

export const dynamic = "force-dynamic";

export default function DnaMenu() {
  const menu = MENUS[5];
  const dataTag = `<script>window.DNA=${JSON.stringify(DNA).replace(/</g, "\\u003c")};</script>`;
  const html = template.html.replace("<!--DNA_DATA-->", dataTag);
  return (
    <>
      <TabShell menu={menu} active="dna" />
      <iframe
        srcDoc={html}
        title="마케팅 DNA"
        className="block w-full border-0 bg-black"
        style={{ height: "calc(100vh - 110px)", minHeight: 640 }}
      />
    </>
  );
}
