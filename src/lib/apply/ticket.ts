// 신청 완료 확인표(짧은 서명 쿠키) — 콜백이 저장에 성공했을 때만 발급, 완료 화면이 검사. 비밀값은 환경변수 APPLY_COOKIE_SECRET (없으면 발급·검사 모두 불가).
import { createHmac, timingSafeEqual } from "node:crypto";

export const TICKET_COOKIE = "apply_ok";
const MAX_AGE_SEC = 3600;

const secret = () => process.env.APPLY_COOKIE_SECRET ?? "";
const mac = (payload: string) => createHmac("sha256", secret()).update(payload).digest("hex");

export function issueTicket(): string | null {
  if (!secret()) return null;
  const payload = String(Math.floor(Date.now() / 1000));
  return `${payload}.${mac(payload)}`;
}

export function verifyTicket(value: string | undefined): boolean {
  if (!value || !secret()) return false;
  const [payload, sig] = value.split(".");
  if (!payload || !sig || !/^\d+$/.test(payload)) return false;
  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(mac(payload), "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return Date.now() / 1000 - Number(payload) <= MAX_AGE_SEC;
}

export const ticketMaxAge = MAX_AGE_SEC;
