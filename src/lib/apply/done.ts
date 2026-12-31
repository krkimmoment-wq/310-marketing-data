// 신청 완료 창 — 신청 페이지 위에 뜸.
// 버튼은 「친구 추가하기」와 「라이브 대기방 입장하기」 두 개만(12/29 18:25 박민수 님). 글은 config.ts 의 DONE.
// 「카톡으로 안내를 보냈어요」는 실제로 발송된 경우(sent)에만 씀(거짓 안내 금지).
import { APPLY, DONE } from "@/lib/apply/config";
import type { TicketState } from "@/lib/apply/ticket";

// 줄 바꿈을 넣고, 「모멘트핏 록코치」를 처럼 괄호 안 글자와 바로 뒤 글자가 두 줄로 갈라지지 않게 묶음
const lines = (s: string) => s.replace(/「[^」]*」/g, (m) => m.replace(/ /g, "\u00a0")).replace(/」(?=[가-힣])/g, "」\u2060").replace(/\n/g, " <br>");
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
#ok .ok-must{margin-top:16px;padding:18px 14px 16px;border-radius:16px;background:var(--sky)}
#ok .ok-must b{display:block;font-size:24px;font-weight:800;line-height:1.35;color:var(--blue)}
#ok .ok-must p{margin:10px 0 0;font-size:17px;line-height:1.5}
#ok .ok-must .ok-s{font-size:16px;color:var(--muted)}
#ok .ok-box{margin-top:14px;padding:18px 14px 16px;border:2px solid #c9d8f5;border-radius:16px}
#ok .ok-box b{display:block;font-size:22px;font-weight:800;line-height:1.3}
#ok .ok-box p{margin:8px 0 0;font-size:17px;line-height:1.5}
#ok .ok-go,#ok .ok-room{min-height:60px;margin-top:14px;padding:6px 10px;font-size:19px;line-height:1.3}
#ok .ok-go{background:var(--blue);color:#fff}
#ok .ok-room{border:2px solid var(--blue);background:#fff;color:var(--blue)}
#ok .ok-t,#ok .ok-must p,#ok .ok-box p,#ok .ok-gift{text-wrap:balance}
@media(max-width:350px){#ok .ok-t br,#ok .ok-must p br,#ok .ok-box br{display:none}}
#ok .ok-gift{margin:18px 0 0;font-size:18px;font-weight:800;line-height:1.5}
/* 낮은 화면(작은 휴대폰, 주소창이 떠 있을 때)에서도 버튼 두 개가 함께 보이게 간격만 줄임 */
@media(max-height:830px){#ok{padding:16px 16px 14px}#ok .ok-c{display:none}#ok h2{margin:4px 36px 0;font-size:24px}#ok .ok-t{margin-top:4px;font-size:16px}#ok .ok-must{margin-top:10px;padding:12px}#ok .ok-must b{font-size:20px}#ok .ok-must p,#ok .ok-box p{margin-top:6px;font-size:16px;line-height:1.4}#ok .ok-box{margin-top:10px;padding:12px}#ok .ok-box b{font-size:19px}#ok .ok-go,#ok .ok-room{min-height:52px;margin-top:8px}#ok .ok-gift{margin-top:10px;font-size:16px}}
@media(max-height:600px){#ok{padding:12px 14px 10px}#ok .ok-must,#ok .ok-box{margin-top:8px;padding:9px 10px}#ok .ok-must b{line-height:1.25}#ok .ok-must .ok-s br,#ok .ok-gift br{display:none}#ok .ok-gift{margin-top:8px;line-height:1.35}}
/* 제목 위 「신청됐어요」 한 줄(20px). 그만큼 둘레 여백을 줄여 창 높이는 그대로 */
#ok.ok-2 h2{margin-top:12px}#ok h2 small{display:block;font-size:17px;line-height:20px;color:var(--blue)}
#ok.ok-2 .ok-c{width:56px;height:56px}
@media(max-height:830px){#ok.ok-2{padding-top:8px}#ok.ok-2 h2{margin:0 32px;line-height:26px}#ok.ok-2 .ok-must{margin-top:6px}}
@media(max-height:600px){#ok.ok-2{padding-top:4px}#ok.ok-2 .ok-must{margin-top:4px}}
@media(max-width:379px) and (max-height:830px){#ok.ok-2 h2{font-size:22px}}
@media(max-width:350px){#ok.ok-2 h2{margin-inline:24px;font-size:20px;letter-spacing:-.05em}}
#ok a:focus-visible,#ok .ok-x:focus-visible{outline:3px solid #8bb4f5;outline-offset:2px}
body:has(#ok[open]){overflow:hidden}`;

export function doneDialog(state: TicketState) {
  const { must, add, room, gift } = DONE;
  const first = state === "sent" ? DONE.sent : ""; // 제목 아래 첫 줄
  const roomBox = APPLY.room.url
    ? `
  <div class="ok-box">
    <b>${room.title}</b>
    <p>${lines(room.text)}</p>
    <a class="ok-room" href="${attr(APPLY.room.url)}" rel="noopener">${APPLY.room.label}</a>
  </div>`
    : "";
  return `<style>${CSS}</style>
<dialog id="ok"${state === "again" ? "" : ' class="ok-2"'} aria-labelledby="ok-t">
  <button class="ok-x" type="button" aria-label="닫기">×</button>
  <div class="ok-c"><svg width="38" height="38" viewBox="0 0 56 56" aria-hidden="true"><path d="M10 29l13 13L46 14" fill="none" stroke="#184A9F" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  <h2 id="ok-t" tabindex="-1" autofocus>${state === "again" ? DONE.titleAgain : `<small>${DONE.done}</small>${DONE.title}`}</h2>${first && `\n  <p class="ok-t">${lines(first)}</p>`}
  <div class="ok-must">
    <b>${lines(must)}</b>
    <p>${lines(add.text)}</p>
    <a class="ok-go" href="${attr(APPLY.channelAddUrl)}" rel="noopener">${add.label}</a>
    <p class="ok-s">${lines(add.note)}</p>
  </div>${roomBox}
  <p class="ok-gift">${lines(gift)}</p>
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
