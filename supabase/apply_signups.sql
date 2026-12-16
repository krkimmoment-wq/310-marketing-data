-- ============================================================
-- 신청자 명단 표 (초안 · 아직 실행 안 함) — 2026-12-16
-- 박민수 님이 Supabase SQL Editor 에 붙여넣고 [Run] 한 번. 실행 전까지 /apply 는 저장을 건너뛰고 「저장 준비 중」으로 안내합니다.
-- ============================================================
create table if not exists apply_signups (
  id          bigint generated always as identity primary key,
  event_key   text not null,                -- 신청 묶음(특강·챌린지 구분)
  kakao_id    text not null,                -- 카카오 회원번호(숫자)
  nickname    text,                         -- 동의한 경우만
  created_at  timestamptz default now(),
  unique (event_key, kakao_id)              -- 같은 사람이 두 번 눌러도 한 줄
);
-- ★ RLS 2줄 세트
alter table apply_signups enable row level security;
-- 신청자(로그인 안 한 사람)는 넣기만 가능, 읽기는 로그인한 운영자만
create policy apply_signups_insert_anon on apply_signups for insert to anon with check (true);
create policy apply_signups_read_auth on apply_signups for select to authenticated using (true);
