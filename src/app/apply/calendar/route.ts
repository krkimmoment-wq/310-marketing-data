// 휴대폰 캘린더 파일 — (12/29 완료 창에서 캘린더 버튼을 뺌. 주소만 남겨 둠) 개인정보 없음.
import { icsFile } from "@/lib/apply/calendar";

export const dynamic = "force-dynamic";

export const GET = () =>
  new Response(icsFile(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="live-0104.ics"', // inline 이어야 아이폰에서 바로 「캘린더에 추가」 화면이 뜸
      "Cache-Control": "no-store",
    },
  });
