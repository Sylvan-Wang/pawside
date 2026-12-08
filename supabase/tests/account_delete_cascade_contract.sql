-- 删除账号的数据库前提：删掉 auth.users 那一行，用户自己的数据要全部跟着删掉。
-- app/api/account/delete/route.ts 只调用 admin.auth.admin.deleteUser，剩下全靠这里的外键。
-- rollback-only. Needs supabase/migrations applied (see scripts/local-supabase/README.md).
--
-- 2026-12-08 另做过一次行为核对：把每个会建测试用户的合约（训练开始 / 完成、换方法、
-- 小爪、饮食、设备等 11 个）跑到最后，再删掉全部测试用户，所有带 user_id 的表都清零；
-- workout_sessions.cycle_id 的 on delete restrict 没有挡住级联。

begin;

do $$
declare
  missing text;
  u uuid := gen_random_uuid();
  n int;
begin
  -- 1. 每张带 user_id 的表，user_id 都必须外键到 auth.users 且 on delete cascade
  select string_agg(c.table_name::text, ', ' order by c.table_name) into missing
  from information_schema.columns c
  join information_schema.tables t using (table_schema, table_name)
  where c.table_schema = 'public' and c.column_name = 'user_id' and t.table_type = 'BASE TABLE'
    and not exists (
      select 1
      from pg_constraint con
      join pg_attribute a on a.attrelid = con.conrelid and a.attnum = any (con.conkey)
      where con.contype = 'f'
        and con.conrelid = format('public.%I', c.table_name)::regclass
        and con.confrelid = 'auth.users'::regclass
        and a.attname = 'user_id'
        and con.confdeltype = 'c'
    );
  if missing is not null then
    raise exception 'tables whose user_id does not cascade from auth.users: %', missing;
  end if;

  -- 2. user_profiles 用主键 id 关联
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.user_profiles'::regclass and confrelid = 'auth.users'::regclass
      and contype = 'f' and confdeltype = 'c'
  ) then
    raise exception 'user_profiles does not cascade from auth.users';
  end if;

  -- 3. 其他指向 auth.users 的外键（审核人、导入人、食物候选的提交人）不能挡住删除
  select string_agg(cl.relname || ':' || pg_get_constraintdef(con.oid), '; ') into missing
  from pg_constraint con join pg_class cl on cl.oid = con.conrelid
  where con.contype = 'f' and con.confrelid = 'auth.users'::regclass
    and con.confdeltype not in ('c', 'n');
  if missing is not null then
    raise exception 'foreign keys to auth.users that would block account deletion: %', missing;
  end if;

  -- 4. 行为：建一个有资料、体测、饮食、小爪对话的用户，删掉后一行不剩
  insert into auth.users (id, email) values (u, 'delete@contract.test');
  insert into public.user_profiles (id) values (u) on conflict do nothing;
  insert into public.body_metrics (user_id, date, weight_kg) values (u, current_date, 60);
  insert into public.coach_conversations (user_id) values (u);

  delete from auth.users where id = u;

  select count(*) into n from public.user_profiles where id = u;
  if n > 0 then raise exception 'user_profiles row survived account deletion'; end if;
  select count(*) into n from public.body_metrics where user_id = u;
  if n > 0 then raise exception 'body_metrics rows survived account deletion'; end if;
  select count(*) into n from public.coach_conversations where user_id = u;
  if n > 0 then raise exception 'coach_conversations rows survived account deletion'; end if;
end;
$$;

rollback;
