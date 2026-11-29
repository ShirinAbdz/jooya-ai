-- Fix: "permission denied for table resumes" (42501).
-- RLS policies decide WHICH rows; the table also needs basic privileges to be reachable at all.
-- The new table only had TRUNCATE/REFERENCES/TRIGGER, not the normal row privileges.

begin;

-- Logged-in users: normal row access (RLS policies still restrict to own rows).
grant select, insert, update, delete on public.resumes to authenticated;

-- Server-side admin key.
grant all on public.resumes to service_role;

-- Safety: nobody from the browser side should be able to truncate or alter structure.
revoke truncate, references, trigger on public.resumes from anon, authenticated;
revoke all on public.resumes from anon;

commit;
