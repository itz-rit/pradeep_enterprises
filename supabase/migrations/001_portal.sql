create table recruiter_profiles(id uuid primary key references auth.users on delete cascade);
create table jobs(id uuid primary key,data jsonb not null check(data->>'status' in ('Draft','Published','Closed','Archived')),created_at timestamptz default now(),actor text default 'seed');
create unique index job_slug on jobs((data->>'slug'));
create table applications(id uuid primary key,data jsonb not null,job_id uuid references jobs,created_at timestamptz default now(),actor text not null);
create unique index reference on applications((data->>'reference'));
create index applicant_job on applications(job_id);
create function open_job() returns trigger language plpgsql as $$
begin
if exists(select 1 from settings where data->>'accept'='false') then raise exception 'Unavailable'; end if;
new.job_id:=(new.data->>'job')::uuid;
perform 1 from jobs where id=new.job_id and data->>'status'='Published' and (data->>'deadline'='' or data->>'deadline'>=to_char(now() at time zone 'Asia/Kolkata','YYYY-MM-DD')) for share;
if not found then raise exception 'Unavailable'; end if;
return new;
end $$;
create trigger check_open before insert on applications for each row execute function open_job();
create table settings(id uuid primary key,data jsonb not null,created_at timestamptz default now(),actor text);
create table audit_logs(id uuid primary key default gen_random_uuid(),entity text,record_id uuid,actor text,created_at timestamptz default now());
create function log_change() returns trigger language plpgsql as $$
begin insert into audit_logs(entity,record_id,actor) values(tg_table_name,new.id,new.actor);return new;end $$;
create table limits(k text primary key,n int,stamp timestamptz default now());
create function hit(bucket text) returns int language sql as $$
insert into limits values(bucket,1,now()) on conflict(k) do update set n=limits.n+1 returning n;
$$;
revoke execute on function hit(text) from public,anon,authenticated;
grant execute on function hit(text) to service_role;
do $$declare t text;begin
foreach t in array array['jobs','applications','settings','audit_logs','limits','recruiter_profiles'] loop
execute format('alter table %I enable row level security',t);
execute format('revoke all on %I from anon, authenticated',t);
execute format('grant all on %I to service_role',t);
if t in ('jobs','applications','settings') then execute format('create trigger audit after insert or update on %I for each row execute function log_change()',t);end if;
end loop;end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('resumes','resumes',false,3145728,array['application/pdf']);
