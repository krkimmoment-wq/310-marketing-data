// 신청 완료 창 — 신청 페이지 위에 뜸(12/22 박민수 님: 아마겟돈 녹화처럼, 캘린더 버튼 포함).
// 칸 하나 = 라이브 주소 받기(채널 추가 → 채팅에 「라이브」), 칸 둘 = 라이브 대기방(12/29 박민수 님). 글은 config.ts 의 DONE.
// 「카톡으로 안내를 보냈어요」는 실제로 발송된 경우(sent)에만 씀(거짓 안내 금지).
import { googleCalendarUrl } from "@/lib/apply/calendar";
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
#ok .ok-box{margin-top:18px;padding:18px 14px 16px;border:2px solid #c9d8f5;border-radius:16px}
#ok .ok-box b{display:block;font-size:22px;font-weight:800;line-height:1.3}
#ok .ok-box p{margin:8px 0 0;font-size:17px;line-height:1.5}
#ok .ok-box .ok-s{margin-top:12px;font-size:16px;color:var(--muted)}
#ok .ok-go,#ok .ok-room{min-height:60px;margin-top:14px;padding:6px 10px;font-size:19px;line-height:1.3}
#ok .ok-go{background:var(--blue);color:#fff}
#ok .ok-go i{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#fff;color:var(--blue);font-size:16px;font-style:normal;line-height:1}
#ok .ok-room{border:2px solid var(--blue);background:#fff;color:var(--blue)}
#ok .ok-type{display:flex;align-items:center;gap:10px;margin-top:10px;padding:12px;border-radius:12px;background:var(--sky);pointer-events:none;user-select:none;-webkit-user-select:none}
#ok .ok-type span{flex:1;min-width:0;padding:7px 14px;border-radius:6px;background:#fff;font-size:18px;line-height:1.5;text-align:left}
#ok .ok-type span::after{content:"";display:inline-block;width:2px;height:1.05em;margin-left:3px;vertical-align:-.15em;background:var(--blue)}
#ok .ok-type svg{flex:none;color:#7f9ccf}
#ok .ok-copy{position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px}
#ok .ok-t,#ok .ok-box p,#ok .ok-gift{text-wrap:balance}
@media(max-width:350px){#ok .ok-t br,#ok .ok-box br{display:none}}
#ok .ok-gift{margin:18px 0 0;font-size:18px;font-weight:800;line-height:1.5}
#ok .ok-when{margin-top:18px;padding:16px 14px 14px;border-radius:16px;background:var(--sky);text-align:left}
#ok .ok-when b{display:block;font-size:19px;font-weight:800;line-height:1.35}
#ok .ok-when p{margin:6px 0 12px;font-size:16px;line-height:1.5;color:var(--muted)}
#ok .ok-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#ok .ok-two a{min-height:52px;padding:0 4px;border:2px solid var(--blue);background:#fff;color:var(--blue);font-size:17px}
#ok .ok-two a.p{background:var(--blue);color:#fff}
#ok a:focus-visible,#ok .ok-x:focus-visible{outline:3px solid #8bb4f5;outline-offset:2px}
body:has(#ok[open]){overflow:hidden}`;

export function doneDialog(state: TicketState, origin: string, inKakaoTalk: boolean) {
  const { live, room, gift } = DONE;
  const ics = `${origin}/apply/calendar`;
  // 카톡 안 브라우저는 파일을 못 여는 경우가 있어 휴대폰의 기본 브라우저로 넘김
  const phone = inKakaoTalk ? `kakaotalk://web/openExternal?url=${encodeURIComponent(ics)}` : ics;
  const first = state === "sent" ? DONE.sent : state === "again" ? DONE.again : ""; // 제목 아래 첫 줄
  const roomBox = APPLY.room.url
    ? `
  <div class="ok-box">
    <b>${room.title}</b>
    <p>${lines(room.text)}</p>
    <a class="ok-room" href="${attr(APPLY.room.url)}" rel="noopener">${APPLY.room.label}</a>
  </div>`
    : "";
  return `<style>${CSS}</style>
<dialog id="ok" aria-labelledby="ok-t">
  <button class="ok-x" type="button" aria-label="닫기">×</button>
  <div class="ok-c"><svg width="38" height="38" viewBox="0 0 56 56" aria-hidden="true"><path d="M10 29l13 13L46 14" fill="none" stroke="#184A9F" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  <h2 id="ok-t" tabindex="-1" autofocus>${state === "again" ? DONE.titleAgain : DONE.title}</h2>${first && `\n  <p class="ok-t">${lines(first)}</p>`}
  <div class="ok-box">
    <b>${live.title}</b>
    <p>${lines(live.text)}</p>
    <a class="ok-go" href="${attr(APPLY.channelAddUrl)}" rel="noopener"><i>1</i>${live.add}</a>
    <p class="ok-s">${lines(live.how)}</p>
    <div class="ok-type" role="img" aria-label="${attr(live.wordAlt)}"><span>${live.word}</span><svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21.5 12 3 3.5v6.6L15 12 3 13.9z" fill="currentColor"/></svg></div>
    <p class="ok-s">${lines(live.arrived)}</p>
    <a class="ok-go ok-chat" href="${attr(APPLY.channelChatUrl)}" rel="noopener"><i>2</i>${live.chat}</a>
    <p class="ok-s">${lines(live.paste)}</p>
    <p class="ok-s">${lines(live.note)}</p>
  </div>${roomBox}
  <p class="ok-gift">${lines(gift)}</p>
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
  // 2번 버튼: 누르는 순간 「라이브」를 복사하고 링크는 그대로 열리게 둠(복사가 안 돼도 채팅방은 열림).
  // 카카오톡 안 브라우저는 새 방식(navigator.clipboard)이 막혀 있어 옛 방식을 먼저 함. 복사용 칸은 창 안에 있어야 골라지고, display:none 이면 복사가 안 됨
  ok.querySelector('.ok-chat').addEventListener('click', () => {
    const word = ${JSON.stringify(live.word)};
    try {
      const box = document.createElement('textarea');
      box.className = 'ok-copy';
      box.readOnly = true;
      box.value = word;
      ok.append(box);
      box.focus({ preventScroll: true });
      box.setSelectionRange(0, word.length);
      document.execCommand('copy');
      box.remove();
    } catch {}
    try {
      navigator.clipboard.writeText(word).catch(() => {});
    } catch {}
  });
}
</script>
`;
}
