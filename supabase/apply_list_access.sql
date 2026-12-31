-- 라이브 신청자 파일 받기(310 웹 > 등록·기수 관리 > 라이브 신청자). 두 표 모두 정책이 없어 서버 전용 키로만 읽고 씀.
do $$ begin
  if (select count(*) from auth.users) <> 2 then raise exception '계정이 둘이 아닙니다. 멈춤'; end if;
end $$;
create table if not exists apply_list_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  until   timestamptz not null          -- 이 시각이 지나면 저절로 닫힘
);
create table if not exists apply_list_downloads (
  id         bigint generated always as identity primary key,
  user_id    uuid not null,
  event_key  text not null,
  mode       text not null check (mode in ('all','new')),
  people     int not null,
  last_id    bigint not null,
  created_at timestamptz not null default now()
);
alter table apply_list_access enable row level security;
alter table apply_list_downloads enable row level security;
revoke all on apply_list_access, apply_list_downloads from anon, authenticated;
grant select, insert on apply_list_downloads to service_role;
grant select on apply_list_access to service_role;
-- 지금 있는 두 계정(이사님, 박민수 님)에 1/4 라이브가 끝날 때까지 열기
insert into apply_list_access (user_id, until)
  select id, '2027-01-05 00:00+09' from auth.users
  on conflict (user_id) do update set until = excluded.until;
