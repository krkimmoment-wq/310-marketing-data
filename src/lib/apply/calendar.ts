// 라이브 일정을 캘린더에 넣는 두 가지 길: 구글 캘린더 주소, 휴대폰 캘린더 파일(.ics, 시작 전 알림 포함)
import { APPLY } from "@/lib/apply/config";

const { start, end, alarmMinutes } = APPLY.calendar;
const utc = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
const memo = `라이브 주소는 카카오톡 채널 「${APPLY.channelName}」 채팅에 「라이브」라고 남기신 분께 보내 드립니다.\n「라이브」 남기기: ${APPLY.channelChatUrl}\n채널 추가: ${APPLY.channelAddUrl}`;

export const googleCalendarUrl = () =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: APPLY.title,
    dates: `${utc(start)}/${utc(end)}`,
    ctz: "Asia/Seoul",
    details: memo,
  })}`;

const esc = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");

// 규격상 한 줄은 75바이트까지라 긴 줄은 나눠 적음(한글은 한 글자가 3바이트)
const fold = (line: string) => {
  let out = "";
  let size = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch);
    if (size + n > 73) {
      out += "\r\n ";
      size = 1;
    }
    out += ch;
    size += n;
  }
  return out;
};

export const icsFile = () =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//310 DIET CLASS//Live//KO",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${APPLY.eventKey}@310dietclass`,
    `DTSTAMP:${utc(new Date().toISOString())}`,
    `DTSTART:${utc(start)}`,
    `DTEND:${utc(end)}`,
    `SUMMARY:${esc(APPLY.title)}`,
    `DESCRIPTION:${esc(memo)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(APPLY.title)}`,
    `TRIGGER:-PT${alarmMinutes}M`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
