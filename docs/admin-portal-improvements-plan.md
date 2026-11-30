# Admin Portal (Staff Portal) — Fixes, Cleanup & Polish

## Goals
1. Eliminate the Supabase "schema cache" errors on every admin page.
2. Fix the profile dropdown (Profile / Security / Export) so it works.
3. Clean up the duplicated header / dead sidebar and deliver a consistent layout.
4. Add real **Profile** and **Security** pages.
5. Replace hardcoded fake data / placeholder identities with real session + DB data where it matters.

---

## 1. Database (Local Supabase CLI) — fixes `influencer_enquiries`
The table exists in `supabase/migrations/0018_enquiries.sql` but was never applied to the running DB.

**Actions (documented in final message, run by user):**
- Apply all pending migrations: `npx supabase migration up` (or `npx supabase db push`).
- Reload PostgREST schema cache so the new table/relationships are visible:
  `psql "$SUPABASE_DB_URL" -c "NOTIFY pgrst, 'reload schema';"`
  (or via Supabase Studio SQL editor).
- Verify: re-open `/staff-portal/enquiries` and `/staff-portal` — no cache error.

No code change needed for this beyond the graceful-error polish in §6.

---

## 2. Code bug — `campaign_creators` relationship (fixes Campaigns + Reports)
No `campaign_creators` table exists. Real relations: `campaign_applications`, `collaborations`.

- `src/app/staff-portal/(app)/campaigns/action.ts` (line ~133):
  replace `creator_count:campaign_creators(count)` with `creator_count:collaborations(count)`.
  Keep `application_count:campaign_applications(count)`.
- `src/app/staff-portal/(app)/reports/action.ts` (line ~66):
  same replacement (`collaborations(count)`).
- `creator_count` mapping in both files already reads `?.[0]?.count` — no change needed.

---

## 3. Layout cleanup — remove duplicate headers, wire the sidebar
`AdminLayout.tsx` currently renders `SiteHeader` + an inline `<header>` + `AdminHeader` (3 headers) and never uses `AdminSidebar`.

- Rewrite `src/components/admin/AdminLayout.tsx`:
  - Desktop (`lg:`): fixed `AdminSidebar` (already built) + top `AdminHeader`.
  - Mobile: sidebar becomes a slide-over drawer toggled by the `Menu` button in `AdminHeader`; a backdrop closes it.
  - Remove `SiteHeader`/`SiteFooter` from the admin shell (keep footer optional at bottom).
  - Single, consistent top bar.
- Update `AdminHeader.tsx` props: `onToggleSidebar` now controls the mobile drawer; keep collapse state in `AdminLayout`.

---

## 4. Profile dropdown — make it work (click-based) + real pages
`AdminHeader.tsx` menu currently: hover-open, Profile/Security both → `/settings`, Export → dummy data.

- Replace hover open with **click** toggle + outside-click/Esc close (use a ref + effect).
- Wire items:
  - **Profile** → `/staff-portal/profile`
  - **Security** → `/staff-portal/security`
  - **Export Data** → real export of the current section's rows (reuse `exportToJson`/`ExportButton` data); if no rows, export the admin's own profile summary.
  - **Sign out** → existing `signOut()`.
- Show real user name/role/email in the menu header (from session, see §5).

---

## 5. Real session identity (remove `"current-user-id"` placeholders)
Add a small server helper `src/lib/auth/current-admin.ts`:
- `getCurrentAdmin()` → reads session via `createServerSupabaseClient()`, returns `{ id, fullName, email, role }` from `profiles` + `profile_user_roles`/`user_roles`.

Use it in:
- `enquiries/action.ts` callers in `EnquiriesClient.tsx` (replace `"current-user-id"`/`"Current User"`).
- `campaigns/action.ts` `updateCampaignStatus` caller in `CampaignListClient.tsx`.
- Pass real name/role into `AdminLayout` → `AdminHeader`/`AdminSidebar` (server layout can fetch and pass down).

---

## 6. Graceful error handling (so one missing table doesn't blank a page)
- Dashboard `page.tsx`: if `getEnquiryStats` errors, keep campaign stats and show a small inline warning instead of throwing and hiding the whole dashboard.
- Enquiries `action.ts` already returns `{ error }`; surface a friendlier message when the error mentions "schema cache"/"does not exist" (suggest running migrations).

---

## 7. New pages
### `src/app/staff-portal/(app)/profile/page.tsx` (client)
- Load current admin via a new `getMyProfile()` server action.
- Show avatar (initial), full name, email, role badges, member since, last sign-in.
- Allow editing **full name** (update `profiles.full_name`) via `updateMyProfile()`.

### `src/app/staff-portal/(app)/security/page.tsx` (client)
- Change password form (uses existing `updatePassword` flow / `supabase.auth.updateUser`).
- Active session info (email, last sign-in, role).
- Sign out button.
- Read-only security posture list (reuse the styling from settings).

Add both to `NAV_ITEMS` in `AdminSidebar.tsx` (and mobile drawer).

---

## 8. Polish (no new feature surface)
- `settings/page.tsx`: keep, but make "Save Configuration" persist to a `settings` jsonb (best-effort) or clearly mark as display-only; remove fake `alert()` on "Regenerate CSRF" (replace with a toast/inline note). (Minimal — not a new feature.)
- Dashboard: replace hardcoded `monthlyData` with `getMonthlyPerformance()` real data; label estimated changes as "estimated" or drop fake "+12%" chips.
- Consistent status color maps (already present) reused across pages.
- Verify dark mode + responsive layout after header/sidebar change.

---

## Files touched
- DB: (user runs) `npx supabase migration up` + `NOTIFY pgrst, 'reload schema';`
- `src/app/staff-portal/(app)/campaigns/action.ts`
- `src/app/staff-portal/(app)/reports/action.ts`
- `src/components/admin/AdminLayout.tsx`
- `src/components/admin/AdminHeader.tsx`
- `src/components/admin/AdminSidebar.tsx` (add Profile/Security nav)
- `src/app/staff-portal/(app)/profile/page.tsx` (new) + `action.ts` (new)
- `src/app/staff-portal/(app)/security/page.tsx` (new)
- `src/app/staff-portal/(app)/enquiries/EnquiriesClient.tsx`
- `src/app/staff-portal/(app)/campaigns/CampaignListClient.tsx`
- `src/app/staff-portal/(app)/page.tsx` (dashboard graceful errors + real monthly data)
- `src/app/staff-portal/(app)/settings/page.tsx` (minor)
- `src/lib/auth/current-admin.ts` (new)

## Validation
- `npm run build` and `npm run lint` pass.
- Manual: every sidebar item loads with no schema-cache error; profile menu opens on click, all items work; Profile edit persists; Security password change works; Campaigns/Reports show creator counts; dashboard degrades gracefully if a table is missing.

## Out of scope
- Applying migrations to a hosted DB (user confirmed local CLI).
- Billing/payments/integrations features.