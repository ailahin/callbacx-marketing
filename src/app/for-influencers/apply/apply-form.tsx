"use client";

import * as React from "react";
import Link from "next/link";
import { Input, Textarea, Select, FormField } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SuccessState } from "@/components/states/Success";
import { UserIcon, MailIcon, GlobeIcon, LinkIcon, UsersIcon } from "@/components/ui/icons";

const platforms = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
  { value: "x", label: "X (Twitter)" },
  { value: "facebook", label: "Facebook" },
  { value: "other", label: "Other" },
];

export function InfluencerApplyForm() {
  const [formData, setFormData] = React.useState({
    name: "",
    email: "",
    country: "",
    platform: "",
    profileLink: "",
    otherLinks: "",
    niche: "",
    audienceSize: "",
    about: "",
    honeypot: "",
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success" | "error">("idle");

  const validate = () => {
    const next: Record<string, string> = {};
    if (!formData.name.trim()) next.name = "Full name is required";
    if (!formData.email.trim()) next.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) next.email = "Enter a valid email address";
    if (!formData.platform) next.platform = "Please select your primary platform";
    if (!formData.profileLink.trim()) next.profileLink = "Profile link is required";
    if (!formData.niche.trim()) next.niche = "Your niche is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.honeypot.trim()) {
      setStatus("success");
      return;
    }
    if (!validate()) return;
    setStatus("submitting");
    try {
      const res = await fetch("/api/influencer-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-sm dark:border-neutral-800">
        <SuccessState
          variant="card"
          title="Enquiry received"
          message="Thanks for joining the Callbacx creator network. Our team will review your profile and get in touch by email when a suitable opportunity arises."
          action={{ label: "Submit another", onClick: () => setStatus("idle"), variant: "outline" }}
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-sm dark:border-neutral-800">
      <form onSubmit={handleSubmit} noValidate className="space-y-6" autoComplete="off">
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={formData.honeypot}
          onChange={(e) => setFormData({ ...formData, honeypot: e.target.value })}
          style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}
          aria-hidden="true"
        />

        <h2 className="text-lg font-semibold text-text-primary">Personal information</h2>

        <FormField label="Full name" required error={errors.name}>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Jane Doe"
            leftIcon={<UserIcon className="h-4 w-4" />}
            error={errors.name}
            autoComplete="name"
          />
        </FormField>

        <FormField label="Email address" required error={errors.email}>
          <Input
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="jane@example.com"
            leftIcon={<MailIcon className="h-4 w-4" />}
            error={errors.email}
            autoComplete="email"
            type="email"
          />
        </FormField>

        <FormField label="Country">
          <Input
            value={formData.country}
            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            placeholder="United Kingdom"
            leftIcon={<GlobeIcon className="h-4 w-4" />}
            autoComplete="country-name"
          />
        </FormField>

        <h2 className="text-lg font-semibold text-text-primary pt-2">Your creator profile</h2>

        <FormField label="Primary social media platform" required error={errors.platform}>
          <Select
            value={formData.platform}
            onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
            placeholder="Select a platform"
            options={platforms}
            error={errors.platform}
          />
        </FormField>

        <FormField label="Social media profile link" required error={errors.profileLink}>
          <Input
            value={formData.profileLink}
            onChange={(e) => setFormData({ ...formData, profileLink: e.target.value })}
            placeholder="https://instagram.com/yourhandle"
            leftIcon={<LinkIcon className="h-4 w-4" />}
            error={errors.profileLink}
          />
        </FormField>

        <FormField label="Other social media links (optional)">
          <Input
            value={formData.otherLinks}
            onChange={(e) => setFormData({ ...formData, otherLinks: e.target.value })}
            placeholder="YouTube, TikTok, etc."
            leftIcon={<LinkIcon className="h-4 w-4" />}
          />
        </FormField>

        <FormField label="Your niche" required error={errors.niche}>
          <Input
            value={formData.niche}
            onChange={(e) => setFormData({ ...formData, niche: e.target.value })}
            placeholder="e.g. Beauty & Skincare"
            leftIcon={<UsersIcon className="h-4 w-4" />}
            error={errors.niche}
          />
        </FormField>

        <FormField label="Approximate audience size">
          <Input
            value={formData.audienceSize}
            onChange={(e) => setFormData({ ...formData, audienceSize: e.target.value })}
            placeholder="e.g. 50,000"
          />
        </FormField>

        <FormField label="Tell us about yourself">
          <Textarea
            value={formData.about}
            onChange={(e) => setFormData({ ...formData, about: e.target.value })}
            placeholder="Tell us about your content, audience and the brands you'd love to work with..."
            minRows={5}
          />
        </FormField>

        <Button type="submit" variant="primary" size="lg" disabled={status === "submitting"} className="w-full">
          {status === "submitting" ? "Submitting…" : "Submit your details"}
        </Button>

        {status === "error" && (
          <div className="rounded-lg border border-error-200 bg-error-50 p-4 text-error-700 dark:border-error-800 dark:bg-error-900/30 dark:text-error-300">
            Something went wrong saving your enquiry. Please try again.
          </div>
        )}

        <p className="text-xs text-text-tertiary mt-3">
          Submitting an enquiry does not guarantee representation or a collaboration. We collect only the details you
          provide to review your profile. No account is created and no data is sold. Read our{" "}
          <Link href="/privacy-policy" className="text-brand-600 dark:text-brand-400 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </div>
  );
}