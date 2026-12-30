-- شغّله بعد schema.sql وبعد إضافة حساب الزائرة
create table viewers(user_id uuid primary key references auth.users on delete cascade);
alter table viewers enable row level security;
create function is_viewer() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from viewers where user_id=auth.uid()) $$;
drop policy r on settings;
drop policy r on items;
create policy r on settings for select using((id='live' and is_viewer()) or is_admin());
create policy r on items for select using((visible and is_viewer()) or is_admin());
insert into viewers select id from auth.users where email='maryomti@example.com';
