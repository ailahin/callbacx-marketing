import type { Metadata } from "next";
import { listInfluencerEnquiries } from "@/lib/influencer-enquiries";

export const metadata: Metadata = {
  title: "Influencer Enquiries | Admin",
  description: "Review influencer enquiries submitted through the creator network form.",
};

export const dynamic = "force-dynamic";

export default async function AdminInfluencersPage() {
  let enquiries: Awaited<ReturnType<typeof listInfluencerEnquiries>> = [];
  let error: string | null = null;
  try {
    enquiries = await listInfluencerEnquiries();
  } catch {
    error = "Could not load enquiries.";
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Influencer Enquiries</h1>
          <p className="text-sm text-text-secondary mt-1">
            Profiles submitted through the influencer enquiry form.
          </p>
        </div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">
          {enquiries.length} total
        </span>
      </div>

      {error && (
        <div className="rounded-lg border border-error-200 bg-error-50 p-4 text-error-700 dark:border-error-800 dark:bg-error-900/30 dark:text-error-300">
          {error}
        </div>
      )}

      {enquiries.length === 0 && !error ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-10 text-center dark:border-neutral-800">
          <p className="text-text-secondary">No influencer enquiries yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {enquiries.map((e) => (
            <div
              key={e.id}
              className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-sm dark:border-neutral-800"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-text-primary">{e.name}</h3>
                  <a
                    href={`mailto:${e.email}`}
                    className="text-sm text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    {e.email}
                  </a>
                </div>
                <span className="text-xs text-text-tertiary">
                  {new Date(e.createdAt).toLocaleDateString()}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <div>
                  <dt className="text-text-tertiary">Country</dt>
                  <dd className="text-text-secondary">{e.country || "—"}</dd>
                </div>
                <div>
                  <dt className="text-text-tertiary">Platform</dt>
                  <dd className="text-text-secondary">{e.platform}</dd>
                </div>
                <div>
                  <dt className="text-text-tertiary">Niche</dt>
                  <dd className="text-text-secondary">{e.niche}</dd>
                </div>
                <div>
                  <dt className="text-text-tertiary">Audience</dt>
                  <dd className="text-text-secondary">{e.audienceSize || "—"}</dd>
                </div>
              </dl>

              <div className="mt-4 space-y-1 text-sm">
                <a
                  href={e.profileLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-brand-600 dark:text-brand-400 hover:underline truncate"
                >
                  {e.profileLink}
                </a>
                {e.otherLinks && <p className="text-text-tertiary truncate">Other: {e.otherLinks}</p>}
              </div>

              {e.about && (
                <p className="mt-3 text-sm text-text-secondary leading-relaxed border-t border-border-subtle pt-3 dark:border-neutral-800">
                  {e.about}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}