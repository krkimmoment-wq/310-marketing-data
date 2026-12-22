// 신청 완료 확인표(짧은 서명 쿠키) — 콜백이 저장에 성공했을 때만 발급, 완료 화면이 검사. 비밀값은 환경변수 APPLY_COOKIE_SECRET (없으면 발급·검사 모두 불가).
import { createHmac, timingSafeEqual } from "node:crypto";

export const TICKET_COOKIE = "apply_ok";
const MAX_AGE_SEC = 3600;

const secret = () => process.env.APPLY_COOKIE_SECRET ?? "";
const mac = (payload: string) => createHmac("sha256", secret()).update(payload).digest("hex");

// 확인표에 담는 상태: sent=카톡 안내 발송됨, saved=신청만 저장됨(발송 안 함·실패), again=이미 신청한 분
export type TicketState = "sent" | "saved" | "again";

export const ticketReady = () => !!secret();

export function issueTicket(state: TicketState): string | null {
  if (!secret()) return null;
  const payload = `${Math.floor(Date.now() / 1000)}-${state}`;
  return `${payload}.${mac(payload)}`;
}

export function readTicket(value: string | undefined): TicketState | null {
  if (!value || !secret()) return null;
  const [payload, sig] = value.split(".");
  const m = /^(\d+)-(sent|saved|again)$/.exec(payload ?? "");
  if (!m || !sig) return null;
  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(mac(payload), "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return Date.now() / 1000 - Number(m[1]) <= MAX_AGE_SEC ? (m[2] as TicketState) : null;
}

export const ticketMaxAge = MAX_AGE_SEC;
