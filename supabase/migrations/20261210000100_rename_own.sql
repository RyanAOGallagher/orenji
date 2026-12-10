-- Players can rename their own drawing, and change nothing else.
revoke update on drawings from anon, authenticated;
grant update (nick) on drawings to authenticated;
create policy "rename own" on drawings for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
