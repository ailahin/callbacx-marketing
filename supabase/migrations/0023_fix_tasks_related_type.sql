-- Migration 0023: Fix tasks related_type check constraint
-- Add 'influencer' to allowed related_type values

------------------------------------------------------------
-- Update tasks related_type check constraint
------------------------------------------------------------

alter table public.tasks
  drop constraint if exists tasks_related_type_check;

alter table public.tasks
  add constraint tasks_related_type_check
    check (related_type in ('enquiry', 'campaign', 'brand', 'creator', 'general', 'influencer'));

------------------------------------------------------------
-- Comments
------------------------------------------------------------

comment on constraint tasks_related_type_check on public.tasks is 'related_type must be one of: enquiry, campaign, brand, creator, general, influencer';
