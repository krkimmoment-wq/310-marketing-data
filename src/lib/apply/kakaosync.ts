// 카카오싱크 메시지 발송(유료 10원/건) — 초안 자리표시. 키(KAKAOSYNC_KEY)가 없으면 아무것도 하지 않고 건너뜀.
// 실제 호출 규격은 카카오 안내 확정·박민수 님 승인 뒤에 채움. 지금은 어떤 외부 호출도 하지 않음.
export async function sendWelcome(kakaoId: string): Promise<{ skipped: true; reason: string }> {
  void kakaoId;
  if (!process.env.KAKAOSYNC_KEY) return { skipped: true, reason: "KAKAOSYNC_KEY 없음" };
  return { skipped: true, reason: "발송 규격 확정 전(초안)" };
}
