alter table cleaning_requests
  add column if not exists status_comment text not null default '';
