-- Add reviewers (people allowed to approve or reject checks).
-- Use an email, a claude.ai viewer id (the app's "Add me as a reviewer" button fills this in), or both.
insert into public.reviewers (email, display_name) values ('reviewer@example.com', 'Example Reviewer') on conflict do nothing;
