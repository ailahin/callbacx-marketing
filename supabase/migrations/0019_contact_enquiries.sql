-- Migration 0019: Add columns to contact_enquiries for General Enquiries
-- General contact form enhancements

------------------------------------------------------------
-- Add new columns to contact_enquiries
------------------------------------------------------------

alter table public.contact_enquiries
  add column if not exists phone text,
  add column if not exists company text,
  add column if not exists website text,
  add column if not exists subject text,
  add column if not exists how_did_you_hear text,
  add column if not exists preferred_contact text,
  add column if not exists best_time text;

-- Add indexes for new columns
create index if not exists idx_contact_enquiries_subject on public.contact_enquiries(subject) where deleted_at is null;
create index if not exists idx_contact_enquiries_company on public.contact_enquiries(company) where deleted_at is null;
create index if not exists idx_contact_enquiries_phone on public.contact_enquiries(phone) where deleted_at is null;

-- Update comments
comment on table public.contact_enquiries is 'General contact form enquiries from the website. Managed by admin staff.';
comment on column public.contact_enquiries.phone is 'Phone number of the enquirer';
comment on column public.contact_enquiries.company is 'Company name (optional)';
comment on column public.contact_enquiries.website is 'Website URL (optional)';
comment on column public.contact_enquiries.subject is 'Enquiry subject/category';
comment on column public.contact_enquiries.how_did_you_hear is 'How the user heard about Callbacx';
comment on column public.contact_enquiries.preferred_contact is 'Preferred contact method (email/phone/either)';
comment on column public.contact_enquiries.best_time is 'Best time to contact (morning/afternoon/evening/anytime)';
comment on column public.contact_enquiries.notes is 'Array of notes: [{id, admin_id, admin_name, note, created_at}]';