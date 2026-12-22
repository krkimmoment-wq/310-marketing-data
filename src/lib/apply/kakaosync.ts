// 카카오싱크 메시지 발송(유료, 1명당 10원). 규격: developers.kakao.com/docs/latest/ko/kakaosync-message/rest-api
// 안전장치: KAKAO_SYNC_SEND 가 "on" 이고 어드민 키가 있을 때만 나감. 둘 중 하나라도 없으면 외부 호출 없음.
// 실패해도 신청은 그대로 저장된 상태. 이름·회원번호·키는 기록(로그)에 남기지 않음.
import { APPLY, ENV_NAMES, SYNC } from "@/lib/apply/config";

export type SendResult = "sent" | "skipped" | "failed";

export async function sendWelcome(kakaoId: string, name: string | null | undefined): Promise<SendResult> {
  const key = process.env[ENV_NAMES.adminKey];
  if (process.env[ENV_NAMES.syncSend] !== "on" || !key) return "skipped";
  const body = new URLSearchParams({
    channel_public_id: SYNC.channelPublicId,
    receiver_id: kakaoId,
    template_id: SYNC.templateId,
    template_args: JSON.stringify({
      NAME: name || "회원",
      LIVE_TIME: APPLY.time,
      LINK_DOMAIN: SYNC.linkDomain,
      LINK_PATH: SYNC.linkPath,
    }),
  });
  try {
    const r = await fetch("https://kapi.kakao.com/v1/api/talk/channels/sync/message/send", {
      method: "POST",
      headers: { Authorization: `KakaoAK ${key}`, "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
      body,
      signal: AbortSignal.timeout(5000), // 카카오가 느려도 신청 완료 화면은 뜨게
    });
    const j = (await r.json().catch(() => null)) as { result_code?: number; code?: number } | null;
    if (r.ok && j?.result_code === 0) return "sent";
    console.error("[카카오싱크] 발송 실패", r.status, j?.result_code ?? j?.code ?? "");
    return "failed";
  } catch {
    console.error("[카카오싱크] 발송 응답 없음");
    return "failed";
  }
}
