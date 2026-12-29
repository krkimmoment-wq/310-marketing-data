// 신청 완료 창 — 신청 페이지 위에 뜸(12/22 박민수 님: 아마겟돈 녹화처럼, 캘린더 버튼 포함).
// 「카톡으로 안내를 보냈어요」는 실제로 발송된 경우(sent)에만 씀(거짓 안내 금지).
import { googleCalendarUrl } from "@/lib/apply/calendar";
import { APPLY } from "@/lib/apply/config";
import type { TicketState } from "@/lib/apply/ticket";

const CHANNEL = `「${APPLY.channelName}」`;
const ADD = `라이브 주소는 시작 전에 ${CHANNEL} 채널로 보내요.<br>채널을 추가하셔야 받을 수 있어요.`;

const COPY: Record<TicketState, { title: string; sub: string }> = {
  sent: { title: "신청이 완료됐어요", sub: `카톡으로 안내를 보냈어요.<br>라이브 주소는 ${CHANNEL} 채널로 따로 보내요.<br>채널을 추가하셔야 받을 수 있어요.` },
  saved: { title: "신청이 완료됐어요", sub: ADD },
  again: { title: "이미 신청되어 있어요", sub: ADD },
};

const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

// 신청 페이지가 바뀌어도 창 모양이 그대로이게 글꼴·색·칸 이름(ok-)을 창이 따로 가짐
const CSS = `
@font-face{font-family:OkP;font-weight:400;font-display:swap;src:url(/apply-live/Paperlogy-4Regular.ttf)}
@font-face{font-family:OkP;font-weight:800;font-display:swap;src:url(/apply-live/Paperlogy-8ExtraBold.ttf)}
#ok{--blue:#184A9F;--sky:#eef3ff;--ink:#141a2b;--muted:#4a5168;line-height:1.5;width:min(calc(100% - 32px),420px);max-height:calc(100dvh - 32px);margin:auto;padding:30px 20px 20px;border:0;border-radius:22px;background:#fff;color:var(--ink);text-align:center;font-family:OkP,system-ui,sans-serif;word-break:keep-all;overflow:auto}
#ok::backdrop{background:rgba(7,20,48,.66)}
#ok .ok-x{position:absolute;top:8px;right:8px;width:48px;height:48px;border:0;background:none;color:var(--muted);font-size:28px;line-height:1;cursor:pointer}
#ok .ok-c{display:grid;place-items:center;width:72px;height:72px;margin:0 auto;border-radius:50%;background:#d6e8ff}
#ok h2{outline:0;margin:16px 0 0;font-size:28px;font-weight:800;line-height:1.25;color:var(--ink)}
#ok .ok-t{margin:10px 0 0;font-size:18px;line-height:1.55}
#ok a{display:flex;align-items:center;justify-content:center;gap:8px;border-radius:14px;text-align:center;font-weight:800;text-decoration:none}
#ok .ok-go{min-height:60px;margin-top:20px;background:var(--blue);color:#fff;font-size:20px}
#ok .ok-room{min-height:60px;margin-top:10px;border:2px solid var(--blue);background:#fff;color:var(--blue);font-size:20px}
#ok .ok-s{margin:10px 0 0;font-size:16px;line-height:1.5;color:var(--muted)}
#ok .ok-when{margin-top:18px;padding:16px 14px 14px;border-radius:16px;background:var(--sky);text-align:left}
#ok .ok-when b{display:block;font-size:19px;font-weight:800;line-height:1.35}
#ok .ok-when p{margin:6px 0 12px;font-size:16px;line-height:1.5;color:var(--muted)}
#ok .ok-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#ok .ok-two a{min-height:52px;padding:0 4px;border:2px solid var(--blue);background:#fff;color:var(--blue);font-size:17px}
#ok .ok-two a.p{background:var(--blue);color:#fff}
#ok a:focus-visible,#ok .ok-x:focus-visible{outline:3px solid #8bb4f5;outline-offset:2px}
body:has(#ok[open]){overflow:hidden}`;

export function doneDialog(state: TicketState, origin: string, inKakaoTalk: boolean) {
  const { title, sub } = COPY[state];
  const ics = `${origin}/apply/calendar`;
  // 카톡 안 브라우저는 파일을 못 여는 경우가 있어 휴대폰의 기본 브라우저로 넘김
  const phone = inKakaoTalk ? `kakaotalk://web/openExternal?url=${encodeURIComponent(ics)}` : ics;
  const room = APPLY.room.url ? `\n  <a class="ok-room" href="${attr(APPLY.room.url)}" rel="noopener">${APPLY.room.label}</a>\n  <p class="ok-s">라이브 주소는 방이 아니라 채널로 보내요.</p>` : "";
  return `<style>${CSS}</style>
<dialog id="ok" aria-labelledby="ok-t">
  <button class="ok-x" type="button" aria-label="닫기">×</button>
  <div class="ok-c"><svg width="38" height="38" viewBox="0 0 56 56" aria-hidden="true"><path d="M10 29l13 13L46 14" fill="none" stroke="#184A9F" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  <h2 id="ok-t" tabindex="-1" autofocus>${title}</h2>
  <p class="ok-t">${sub}</p>
  <a class="ok-go" href="${attr(APPLY.channelAddUrl)}" rel="noopener">채널 추가하기</a>
  <p class="ok-s">이미 추가하셨으면 누르지 않으셔도 돼요.</p>${room}
  <div class="ok-when">
    <b>1월 4일(월) ${APPLY.time}</b>
    <p>잊지 않게 캘린더에 넣어 두세요.<br>휴대폰 캘린더는 ${APPLY.calendar.alarmMinutes}분 전에 알려 줘요.</p>
    <div class="ok-two"><a href="${attr(googleCalendarUrl())}" target="_blank" rel="noopener">구글 캘린더</a><a class="p" href="${attr(phone)}">휴대폰 캘린더</a></div>
  </div>
</dialog>
<script>
{
  const ok = document.getElementById('ok');
  ok.showModal();
  ok.querySelector('.ok-x').addEventListener('click', () => ok.close());
  ok.addEventListener('close', () => history.replaceState(null, '', '/apply'));
}
</script>
`;
}
