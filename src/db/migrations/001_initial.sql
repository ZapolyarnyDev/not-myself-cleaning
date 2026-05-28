create table users (
  id uuid primary key,
  login text not null unique,
  password text not null,
  full_name text not null,
  phone text not null,
  email text not null
);

create table cleaning_requests (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text not null,
  address text not null,
  contact text not null,
  service text not null,
  date_time text not null,
  payment text not null,
  status text not null check (status in ('new', 'in_work', 'done', 'cancelled')),
  cancel_reason text not null default '',
  status_comment text not null default '',
  created_at timestamptz not null default now()
);

create table sessions (
  token text primary key,
  user_id text not null,
  login text not null,
  full_name text not null,
  phone text not null,
  email text not null,
  is_admin boolean not null,
  created_at timestamptz not null default now()
);

create index cleaning_requests_user_id_idx on cleaning_requests(user_id);
create index cleaning_requests_created_at_idx on cleaning_requests(created_at desc);
