"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import {
  createContact,
  updateContact,
  type Contact,
} from "@/app/staff-portal/(app)/contacts/action";
import { PlusIcon, X, MailIcon, PhoneIcon, BuildingIcon, TagIcon, UsersIcon } from "lucide-react";

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  /** Optional existing contact to edit */
  initialContact?: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    company: string | null;
    job_title: string | null;
    tags: string[];
    notes: string | null;
    contact_type: string | null;
    outreach_status: string | null;
    company_name: string | null;
    decision_maker_name: string | null;
    industry: string | null;
    budget_range: string | null;
    company_size: string | null;
    website: string | null;
    partnership_type: string | null;
    platform: string | null;
    follower_count: number | null;
    niche: string | null;
    engagement_rate: string | null;
    audience_demographics: string | null;
    media_kit_url: string | null;
  };
  adminId: string;
  adminName: string;
}

const CONTACT_TYPE_OPTIONS = [
  { value: "brand", label: "Brand" },
  { value: "influencer", label: "Influencer" },
  { value: "general", label: "General" },
];

const OUTREACH_STATUS_OPTIONS = [
  { value: "not_contacted", label: "Not Contacted" },
  { value: "contacted", label: "Contacted" },
  { value: "replied", label: "Replied" },
  { value: "meeting_booked", label: "Meeting Booked" },
  { value: "deal_closed", label: "Deal Closed" },
  { value: "not_interested", label: "Not Interested" },
];

const CONTACT_FREQUENCY_OPTIONS = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const PARTNERSHIP_TYPE_OPTIONS = [
  { value: "sponsorship", label: "Sponsorship" },
  { value: "affiliate", label: "Affiliate" },
  { value: "product_seeding", label: "Product Seeding" },
  { value: "collaboration", label: "Collaboration" },
  { value: "other", label: "Other" },
];

const PLATFORM_OPTIONS = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
  { value: "twitter", label: "Twitter" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "facebook", label: "Facebook" },
  { value: "other", label: "Other" },
];

export function ContactModal({
  open,
  onClose,
  onSuccess,
  initialContact,
  adminId,
  adminName,
}: ContactModalProps) {
  const [isOpen, setIsOpen] = React.useState(open);
  const [isEditing, setIsEditing] = React.useState(!!initialContact);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const tagsInputRef = React.useRef<HTMLInputElement>(null);

  // Form state - Shared fields
  const [name, setName] = React.useState(initialContact?.name ?? "");
  const [email, setEmail] = React.useState(initialContact?.email ?? "");
  const [phone, setPhone] = React.useState(initialContact?.phone ?? "");
  const [contactType, setContactType] = React.useState(initialContact?.contact_type ?? "general");
  const [outreachStatus, setOutreachStatus] = React.useState(initialContact?.outreach_status ?? "not_contacted");
  const [contactFrequency, setContactFrequency] = React.useState(initialContact?.contact_frequency ?? "weekly");
  const [company, setCompany] = React.useState(initialContact?.company ?? "");
  const [jobTitle, setJobTitle] = React.useState(initialContact?.job_title ?? "");
  const [tags, setTags] = React.useState<string[]>(initialContact?.tags ?? []);
  const [notes, setNotes] = React.useState(initialContact?.notes ?? "");

  // Brand-specific fields
  const [companyName, setCompanyName] = React.useState(initialContact?.company_name ?? "");
  const [decisionMakerName, setDecisionMakerName] = React.useState(initialContact?.decision_maker_name ?? "");
  const [industry, setIndustry] = React.useState(initialContact?.industry ?? "");
  const [budgetRange, setBudgetRange] = React.useState(initialContact?.budget_range ?? "");
  const [companySize, setCompanySize] = React.useState(initialContact?.company_size ?? "");
  const [website, setWebsite] = React.useState(initialContact?.website ?? "");
  const [partnershipType, setPartnershipType] = React.useState(initialContact?.partnership_type ?? "");

  // Influencer-specific fields
  const [platform, setPlatform] = React.useState(initialContact?.platform ?? "");
  const [followerCount, setFollowerCount] = React.useState(initialContact?.follower_count ?? "");
  const [niche, setNiche] = React.useState(initialContact?.niche ?? "");
  const [engagementRate, setEngagementRate] = React.useState(initialContact?.engagement_rate ?? "");
  const [audienceDemographics, setAudienceDemographics] = React.useState(initialContact?.audience_demographics ?? "");
  const [mediaKitUrl, setMediaKitUrl] = React.useState(initialContact?.media_kit_url ?? "");

  React.useEffect(() => {
    setIsOpen(open);
  }, [open]);

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const tag = e.currentTarget.value.trim();
      if (tag && !tags.includes(tag)) {
        setTags([...tags, tag]);
        e.currentTarget.value = "";
        tagsInputRef.current?.focus();
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const contactInput: any = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        contact_type: contactType,
        company: company.trim() || undefined,
        job_title: jobTitle.trim() || undefined,
        tags,
        notes: notes.trim() || undefined,
        outreach_status: outreachStatus,
        contact_frequency: contactFrequency,
      };

      // Brand-specific fields
      if (contactType === "brand") {
        contactInput.company_name = companyName.trim() || undefined;
        contactInput.decision_maker_name = decisionMakerName.trim() || undefined;
        contactInput.industry = industry.trim() || undefined;
        contactInput.budget_range = budgetRange.trim() || undefined;
        contactInput.company_size = companySize.trim() || undefined;
        contactInput.website = website.trim() || undefined;
        contactInput.partnership_type = partnershipType || undefined;
      }

      // Influencer-specific fields
      if (contactType === "influencer") {
        contactInput.platform = platform || undefined;
        contactInput.follower_count = followerCount ? parseInt(followerCount, 10) : undefined;
        contactInput.niche = niche.trim() || undefined;
        contactInput.engagement_rate = engagementRate.trim() || undefined;
        contactInput.audience_demographics = audienceDemographics.trim() || undefined;
        contactInput.media_kit_url = mediaKitUrl.trim() || undefined;
      }

      if (isEditing && initialContact) {
        const result = await updateContact(
          {
            id: initialContact.id,
            ...contactInput,
          },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await createContact(contactInput, adminId, adminName);
        if (result.error) throw new Error(result.error);
      }

      setIsOpen(false);
      onClose();
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save contact");
    } finally {
      setLoading(false);
    }
  };

  const isBrand = contactType === "brand";
  const isInfluencer = contactType === "influencer";

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-2xl dark:border-neutral-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-subtle p-5 sticky top-0 bg-surface dark:bg-neutral-800 z-10">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              {isEditing ? "Edit Contact" : "Add New Contact"}
            </h2>
            <p className="text-xs text-text-secondary">
              {isEditing
                ? "Update contact details and outreach tracking."
                : "Store contact details, type-specific info, and outreach status."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-primary">Full Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sarah Johnson"
              className="bg-input"
              required
            />
          </div>

          {/* Contact Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-primary">Contact Type</label>
            <Select
              value={contactType}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setContactType(e.target.value as any)}
              options={CONTACT_TYPE_OPTIONS}
              className="bg-input"
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <MailIcon className="h-4 w-4 text-text-tertiary" />
              <label className="text-xs font-medium text-text-primary">Email Address</label>
            </div>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sarah@example.com"
              className="bg-input"
              required
            />
          </div>

          {/* Phone & Company Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <PhoneIcon className="h-4 w-4 text-text-tertiary" />
                <label className="text-xs font-medium text-text-primary">Phone</label>
              </div>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="bg-input"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <BuildingIcon className="h-4 w-4 text-text-tertiary" />
                <label className="text-xs font-medium text-text-primary">Company</label>
              </div>
              <Input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Acme Corp"
                className="bg-input"
              />
            </div>
          </div>

          {/* Outreach Status & Frequency Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Outreach Status</label>
              <Select
                value={outreachStatus}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setOutreachStatus(e.target.value as any)}
                options={OUTREACH_STATUS_OPTIONS}
                className="bg-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Contact Frequency</label>
              <Select
                value={contactFrequency}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setContactFrequency(e.target.value as any)}
                options={CONTACT_FREQUENCY_OPTIONS}
                className="bg-input"
              />
            </div>
          </div>

          {/* Job Title & Tags Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Job Title</label>
              <Input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Marketing Manager"
                className="bg-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Tags</label>
              <p className="text-xs text-text-tertiary">
                Type a tag and press Enter to add (e.g. "VIP", "Follow-up")
              </p>
              <div className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/20 transition-all">
                <input
                  ref={tagsInputRef}
                  type="text"
                  defaultValue=""
                  onKeyDown={handleAddTag}
                  placeholder="Add a tag…"
                  className="flex-1 bg-transparent border-none outline-none text-sm text-text-secondary"
                />
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    size="sm"
                    removable
                    onRemove={() => handleRemoveTag(tag)}
                    className="mr-1.5 mb-1.5"
                  >
                    <TagIcon className="h-3 w-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Brand-Specific Section */}
          {isBrand && (
            <section className="rounded-lg border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-4 dark:border-neutral-800">
              <h4 className="text-xs font-semibold text-text-secondary uppercase mb-3 tracking-wider">
                Brand Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Company Name</label>
                  <Input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Decision Maker</label>
                  <Input
                    value={decisionMakerName}
                    onChange={(e) => setDecisionMakerName(e.target.value)}
                    placeholder="e.g. John Smith"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Industry</label>
                  <Input
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. Fashion, Tech"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Budget Range</label>
                  <Input
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    placeholder="e.g. $5k-$10k"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Company Size</label>
                  <Input
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    placeholder="e.g. 50-200 employees"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Website</label>
                  <Input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://acme.com"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Partnership Type</label>
                  <Select
                    value={partnershipType}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPartnershipType(e.target.value)}
                    options={PARTNERSHIP_TYPE_OPTIONS}
                    className="bg-input"
                  />
                </div>
              </div>
            </section>
          )}

          {/* Influencer-Specific Section */}
          {isInfluencer && (
            <section className="rounded-lg border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-4 dark:border-neutral-800">
              <h4 className="text-xs font-semibold text-text-secondary uppercase mb-3 tracking-wider">
                Influencer Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Platform</label>
                  <Select
                    value={platform}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPlatform(e.target.value)}
                    options={PLATFORM_OPTIONS}
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Follower Count</label>
                  <Input
                    type="number"
                    value={followerCount}
                    onChange={(e) => setFollowerCount(e.target.value)}
                    placeholder="e.g. 50000"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Niche</label>
                  <Input
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    placeholder="e.g. Fitness, Beauty"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-primary">Engagement Rate</label>
                  <Input
                    value={engagementRate}
                    onChange={(e) => setEngagementRate(e.target.value)}
                    placeholder="e.g. 3.5%"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-text-primary">Audience Demographics</label>
                  <Input
                    value={audienceDemographics}
                    onChange={(e) => setAudienceDemographics(e.target.value)}
                    placeholder="e.g. 25-34, Female, US"
                    className="bg-input"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-text-primary">Media Kit URL</label>
                  <Input
                    type="url"
                    value={mediaKitUrl}
                    onChange={(e) => setMediaKitUrl(e.target.value)}
                    placeholder="https://..."
                    className="bg-input"
                  />
                </div>
              </div>
            </section>
          )}

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-primary">Notes</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any notes about this contact…"
              rows={3}
              className="bg-input"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-3 text-error-700 dark:text-error-400 text-sm">
              {error}
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end gap-2 pt-4 border-t border-border-subtle">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !name.trim() || !email.trim()}
              className="gap-2"
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Saving…
                </>
              ) : (
                <>
                  <PlusIcon className="h-4 w-4" />
                  {isEditing ? "Save Changes" : "Add Contact"}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
