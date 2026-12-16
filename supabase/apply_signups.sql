-- ============================================================
-- 신청자 명단 표 (초안 · 아직 실행 안 함) — 2026-12-16 (검증 지적 반영: 익명 쓰기 정책 삭제)
-- 박민수 님이 Supabase SQL Editor 에 붙여넣고 [Run] 한 번. 실행 전까지 /apply 는 저장을 건너뛰고 「저장 준비 중」으로 안내합니다.
-- 쓰기: 신청 콜백 서버가 서버 전용 키(환경변수 SUPABASE_SERVICE_ROLE_KEY)로만 넣음. 익명 키로는 넣을 수 없음(정책 없음 = 거절).
-- 읽기: 이 웹에 로그인한 운영자 계정만(지금 웹은 로그인한 사람 모두가 운영자 구조). 신청자는 읽을 수 없음.
-- ============================================================
create table if not exists apply_signups (
  id          bigint generated always as identity primary key,
  event_key   text not null,                -- 신청 묶음(특강·챌린지 구분)
  kakao_id    text not null,                -- 카카오 회원번호(숫자)
  nickname    text,                         -- 동의한 경우만
  created_at  timestamptz default now(),
  unique (event_key, kakao_id)              -- 같은 사람이 두 번 눌러도 한 줄
);
-- ★ RLS 2줄 세트 (켜 두고, 익명·일반 쓰기 정책은 만들지 않음)
alter table apply_signups enable row level security;
create policy apply_signups_read_auth on apply_signups for select to authenticated using (true);
