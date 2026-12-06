"use client";

import * as React from "react";
import { Input, Textarea, Select, FormField } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SuccessState } from "@/components/states/Success";
import {
  UserIcon,
  MailIcon,
  CheckIcon,
  BuildingIcon,
  Link2Icon,
  TagIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type EnquiryType = "brand" | "influencer" | "general";

const enquiryOptions: {
  value: EnquiryType;
  title: string;
  subtitle: string;
  cta: string;
}[] = [
  {
    value: "general",
    title: "General Enquiry",
    subtitle: "I have a general question or enquiry.",
    cta: "Send a Message",
  },
  {
    value: "brand",
    title: "Brand Enquiry",
    subtitle: "Looking to launch an influencer campaign?",
    cta: "Start a Campaign",
  },
  {
    value: "influencer",
    title: "Influencer Enquiry",
    subtitle: "Interested in joining our creator network?",
    cta: "Join Our Network",
  },
];

const budgetOptions = [
  { value: "under-1k", label: "Under £1,000" },
  { value: "1k-5k", label: "£1,000 – £5,000" },
  { value: "5k-10k", label: "£5,000 – £10,000" },
  { value: "10k-25k", label: "£10,000 – £25,000" },
  { value: "25k-plus", label: "£25,000+" },
  { value: "unsure", label: "Not sure yet" },
];

const platformOptions = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
  { value: "x", label: "X (Twitter)" },
  { value: "facebook", label: "Facebook" },
  { value: "other", label: "Other" },
];

const audienceOptions = [
  { value: "under-1k", label: "Under 1,000" },
  { value: "1k-10k", label: "1,000 – 10,000" },
  { value: "10k-50k", label: "10,000 – 50,000" },
  { value: "50k-100k", label: "50,000 – 100,000" },
  { value: "100k-500k", label: "100,000 – 500,000" },
  { value: "500k-plus", label: "500,000+" },
];

const emptyBrand = {
  fullName: "",
  company: "",
  email: "",
  phone: "",
  website: "",
  country: "",
  industry: "",
  objectives: "",
  budget: "",
  howDidYouHear: "",
  message: "",
  honeypot: "",
};

const emptyInfluencer = {
  fullName: "",
  email: "",
  phone: "",
  platform: "",
  profileUrl: "",
  niche: "",
  audience: "",
  about: "",
  honeypot: "",
};

const emptyGeneral = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  website: "",
  subject: "",
  message: "",
  honeypot: "",
};

export function ContactForm() {
  const [enquiryType, setEnquiryType] = React.useState<EnquiryType>("general");
  const [brand, setBrand] = React.useState(emptyBrand);
  const [influencer, setInfluencer] = React.useState(emptyInfluencer);
  const [general, setGeneral] = React.useState(emptyGeneral);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success">("idle");
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const switchType = (next: EnquiryType) => {
    setEnquiryType(next);
    setErrors({});
  };

  const validateBrand = () => {
    const next: Record<string, string> = {};
    if (!brand.fullName.trim()) next.fullName = "Full name is required";
    if (!brand.company.trim()) next.company = "Company name is required";
    if (!brand.email.trim()) next.email = "Work email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(brand.email)) next.email = "Enter a valid email address";
    if (!brand.objectives.trim()) next.objectives = "Tell us your campaign objectives";
    if (!brand.message.trim()) next.message = "Message is required";
    else if (brand.message.trim().length < 10) next.message = "Please tell us a bit more";
    return next;
  };

  const validateInfluencer = () => {
    const next: Record<string, string> = {};
    if (!influencer.fullName.trim()) next.fullName = "Full name is required";
    if (!influencer.email.trim()) next.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(influencer.email)) next.email = "Enter a valid email address";
    if (!influencer.platform) next.platform = "Select your main platform";
    if (!influencer.profileUrl.trim()) next.profileUrl = "Profile URL is required";
    if (!influencer.niche.trim()) next.niche = "Content niche is required";
    if (!influencer.audience) next.audience = "Select your audience size";
    if (!influencer.about.trim()) next.about = "Tell us about your content";
    else if (influencer.about.trim().length < 10) next.about = "Please tell us a bit more";
    return next;
  };

  const validateGeneral = () => {
    const next: Record<string, string> = {};
    if (!general.fullName.trim()) next.fullName = "Full name is required";
    if (!general.email.trim()) next.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(general.email)) next.email = "Enter a valid email address";
    if (!general.subject) next.subject = "Please select a subject";
    if (!general.message.trim()) next.message = "Message is required";
    else if (general.message.trim().length < 10) next.message = "Please tell us a bit more";
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const honeypot =
      enquiryType === "brand" ? brand.honeypot : enquiryType === "influencer" ? influencer.honeypot : general.honeypot;
    if (honeypot.trim()) {
      setStatus("success");
      return;
    }
    const next =
      enquiryType === "brand" ? validateBrand() : enquiryType === "influencer" ? validateInfluencer() : validateGeneral();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("submitting");
    setSubmitError(null);
    try {
      if (enquiryType === "brand") {
        const res = await fetch("/api/brand-enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            companyName: brand.company,
            contactName: brand.fullName,
            email: brand.email,
            phone: brand.phone,
            website: brand.website,
            country: brand.country,
            industry: brand.industry,
            monthlyBudget: brand.budget,
            campaignGoals: brand.objectives,
            howDidYouHear: brand.howDidYouHear,
            message: brand.message,
            websiteHoneypot: brand.honeypot,
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to submit brand enquiry");
        }
      } else if (enquiryType === "influencer") {
        const res = await fetch("/api/influencer-enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: influencer.fullName,
            email: influencer.email,
            phone: influencer.phone,
            country: influencer.country,
            platform: influencer.platform,
            profileLink: influencer.profileUrl,
            otherLinks: influencer.otherLinks,
            niche: influencer.niche,
            audienceSize: influencer.audience,
            about: influencer.about,
            website: influencer.honeypot,
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to submit influencer enquiry");
        }
      } else {
        const payload = {
          fullName: general.fullName,
          email: general.email,
          phone: general.phone,
          company: general.company,
          website: general.website,
          subject: general.subject,
          message: general.message,
          honeypot: general.honeypot,
        };
        console.log("Submitting general enquiry:", payload);
        const res = await fetch("/api/general-enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json();
          console.error("API error:", err);
          throw new Error(err.error || "Failed to submit general enquiry");
        }
      }
      setStatus("success");
    } catch (err) {
      // Surface field-specific validation errors returned by the API so the user
      // knows exactly which field to fix, instead of a generic message.
      const fields = (err as any)?.fields;
      if (fields && typeof fields === "object") {
        const flat: Record<string, string> = {};
        Object.entries(fields as Record<string, unknown[]>).forEach(([key, value]) => {
          if (Array.isArray(value) && value[0] && typeof (value[0] as any).message === "string") {
            flat[key] = (value[0] as any).message;
          }
        });
        if (Object.keys(flat).length > 0) {
          setErrors({ ...errors, ...flat });
        }
      }
      setSubmitError(err instanceof Error ? err.message : "Failed to submit enquiry");
      setStatus("idle");
    }
  };

  if (status === "success") {
    return (
      <SuccessState
        variant="card"
        title={
          enquiryType === "brand"
            ? "Brand enquiry sent"
            : enquiryType === "influencer"
              ? "Influencer enquiry sent"
              : "Message sent"
        }
        message={
          enquiryType === "brand"
            ? "Thanks for reaching out. Our team will review your campaign brief and get back to you by email."
            : enquiryType === "influencer"
              ? "Thanks for joining our network. Our team will review your profile and be in touch about potential brand collaborations."
              : "Thanks for getting in touch. Our team will get back to you soon by email."
        }
        action={{
          label: "Send another",
          onClick: () => {
            setStatus("idle");
            setErrors({});
          },
          variant: "outline",
        }}
      />
    );
  }

  if (submitError) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
        {submitError}
        <button
          onClick={() => setSubmitError(null)}
          className="mt-3 text-sm underline hover:text-brand-600"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6" autoComplete="off">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={
          enquiryType === "brand" ? brand.honeypot : enquiryType === "influencer" ? influencer.honeypot : general.honeypot
        }
        onChange={(e) =>
          enquiryType === "brand"
            ? setBrand({ ...brand, honeypot: e.target.value })
            : enquiryType === "influencer"
              ? setInfluencer({ ...influencer, honeypot: e.target.value })
              : setGeneral({ ...general, honeypot: e.target.value })
        }
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}
        aria-hidden="true"
      />

      {/* Enquiry type selector */}
      <div className="space-y-3">
        <h2 className="text-xl font-semibold text-text-primary">What brings you here?</h2>
        <p className="text-sm text-text-secondary">
          Choose the enquiry that fits you. We'll route it to the right person.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {enquiryOptions.map((opt) => {
            const selected = enquiryType === opt.value;
            return (
              <button
                type="button"
                key={opt.value}
                onClick={() => switchType(opt.value)}
                aria-pressed={selected}
                className={cn(
                  "group relative flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all duration-200",
                  selected
                    ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500 dark:bg-brand-950/30"
                    : "border-border-subtle bg-surface hover:border-brand-300 hover:bg-brand-50/40 dark:hover:bg-brand-950/20 dark:border-neutral-800"
                )}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-text-primary">{opt.title}</span>
                  <span className="mt-0.5 block text-xs text-text-secondary leading-relaxed">{opt.subtitle}</span>
                  <span
                    className={cn(
                      "mt-2 inline-flex items-center gap-1 text-xs font-semibold",
                      selected ? "text-brand-700 dark:text-brand-300" : "text-brand-600 dark:text-brand-400"
                    )}
                  >
                    {opt.cta} →
                  </span>
                </span>
                {selected && (
                  <CheckIcon className="absolute right-3 top-3 h-4 w-4 text-brand-600 dark:text-brand-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand enquiry fields */}
      {enquiryType === "brand" && (
        <div className="space-y-4 pt-2">
          <h2 className="text-xl font-semibold text-text-primary">Brand Enquiry</h2>
          <p className="text-sm text-text-secondary -mt-2">Tell us about your brand and campaign goals.</p>

          <FormField label="Full name" required error={errors.fullName}>
            <Input
              value={brand.fullName}
              onChange={(e) => setBrand({ ...brand, fullName: e.target.value })}
              placeholder="Jane Doe"
              leftIcon={<UserIcon className="h-4 w-4" />}
              error={errors.fullName}
              autoComplete="name"
            />
          </FormField>

          <FormField label="Company name" required error={errors.company}>
            <Input
              value={brand.company}
              onChange={(e) => setBrand({ ...brand, company: e.target.value })}
              placeholder="Acme Co."
              leftIcon={<BuildingIcon className="h-4 w-4" />}
              error={errors.company}
              autoComplete="organization"
            />
          </FormField>

          <FormField label="Work email" required error={errors.email}>
            <Input
              value={brand.email}
              onChange={(e) => setBrand({ ...brand, email: e.target.value })}
              placeholder="jane@acme.com"
              leftIcon={<MailIcon className="h-4 w-4" />}
              error={errors.email}
              autoComplete="email"
              type="email"
            />
          </FormField>

          <FormField label="Mobile number">
            <Input
              value={brand.phone}
              onChange={(e) => setBrand({ ...brand, phone: e.target.value })}
              placeholder="+44 7700 900000"
              inputMode="tel"
              autoComplete="tel"
            />
          </FormField>

          <FormField label="Website">
            <Input
              value={brand.website}
              onChange={(e) => setBrand({ ...brand, website: e.target.value })}
              placeholder="acme.com"
              leftIcon={<Link2Icon className="h-4 w-4" />}
              inputMode="url"
            />
          </FormField>

          <FormField label="Campaign objectives" required error={errors.objectives}>
            <Textarea
              value={brand.objectives}
              onChange={(e) => setBrand({ ...brand, objectives: e.target.value })}
              placeholder="What are you hoping to achieve? (awareness, sales, launches…)"
              minRows={3}
              error={errors.objectives}
            />
          </FormField>

          <FormField label="Estimated budget">
            <Select
              value={brand.budget}
              onChange={(e) => setBrand({ ...brand, budget: e.target.value })}
              placeholder="Select a range (optional)"
              options={budgetOptions}
            />
          </FormField>

          <FormField label="Message" required error={errors.message}>
            <Textarea
              value={brand.message}
              onChange={(e) => setBrand({ ...brand, message: e.target.value })}
              placeholder="Tell us about your campaign, collaboration or question..."
              minRows={5}
              error={errors.message}
            />
          </FormField>
        </div>
      )}

      {/* Influencer enquiry fields */}
      {enquiryType === "influencer" && (
        <div className="space-y-4 pt-2">
          <h2 className="text-xl font-semibold text-text-primary">Influencer Enquiry</h2>
          <p className="text-sm text-text-secondary -mt-2">Introduce yourself and your content.</p>

          <FormField label="Full name" required error={errors.fullName}>
            <Input
              value={influencer.fullName}
              onChange={(e) => setInfluencer({ ...influencer, fullName: e.target.value })}
              placeholder="Jane Doe"
              leftIcon={<UserIcon className="h-4 w-4" />}
              error={errors.fullName}
              autoComplete="name"
            />
          </FormField>

          <FormField label="Email address" required error={errors.email}>
            <Input
              value={influencer.email}
              onChange={(e) => setInfluencer({ ...influencer, email: e.target.value })}
              placeholder="jane@example.com"
              leftIcon={<MailIcon className="h-4 w-4" />}
              error={errors.email}
              autoComplete="email"
              type="email"
            />
          </FormField>

          <FormField label="Mobile number">
            <Input
              value={influencer.phone}
              onChange={(e) => setInfluencer({ ...influencer, phone: e.target.value })}
              placeholder="+44 7700 900000"
              inputMode="tel"
              autoComplete="tel"
            />
          </FormField>

          <FormField label="Social media platform" required error={errors.platform}>
            <Select
              value={influencer.platform}
              onChange={(e) => setInfluencer({ ...influencer, platform: e.target.value })}
              placeholder="Select your main platform"
              options={platformOptions}
              error={errors.platform}
            />
          </FormField>

          <FormField label="Profile URL" required error={errors.profileUrl}>
            <Input
              value={influencer.profileUrl}
              onChange={(e) => setInfluencer({ ...influencer, profileUrl: e.target.value })}
              placeholder="https://instagram.com/yourhandle"
              leftIcon={<Link2Icon className="h-4 w-4" />}
              error={errors.profileUrl}
              inputMode="url"
            />
          </FormField>

          <FormField label="Content niche" required error={errors.niche}>
            <Input
              value={influencer.niche}
              onChange={(e) => setInfluencer({ ...influencer, niche: e.target.value })}
              placeholder="e.g. Fashion, Fitness, Tech"
              leftIcon={<TagIcon className="h-4 w-4" />}
              error={errors.niche}
            />
          </FormField>

          <FormField label="Audience size" required error={errors.audience}>
            <Select
              value={influencer.audience}
              onChange={(e) => setInfluencer({ ...influencer, audience: e.target.value })}
              placeholder="Select your audience size"
              options={audienceOptions}
              error={errors.audience}
            />
          </FormField>

          <FormField label="About your content" required error={errors.about}>
            <Textarea
              value={influencer.about}
              onChange={(e) => setInfluencer({ ...influencer, about: e.target.value })}
              placeholder="Tell us about your content, audience and the brands you'd love to work with..."
              minRows={5}
              error={errors.about}
            />
          </FormField>
        </div>
      )}

      {/* General enquiry fields */}
      {enquiryType === "general" && (
        <div className="space-y-4 pt-2">
          <h2 className="text-xl font-semibold text-text-primary">General Enquiry</h2>
          <p className="text-sm text-text-secondary -mt-2">Ask us anything — we're happy to help.</p>

          <FormField label="Full name" required error={errors.fullName}>
            <Input
              value={general.fullName}
              onChange={(e) => setGeneral({ ...general, fullName: e.target.value })}
              placeholder="Jane Doe"
              leftIcon={<UserIcon className="h-4 w-4" />}
              error={errors.fullName}
              autoComplete="name"
            />
          </FormField>

          <FormField label="Email address" required error={errors.email}>
            <Input
              value={general.email}
              onChange={(e) => setGeneral({ ...general, email: e.target.value })}
              placeholder="jane@example.com"
              leftIcon={<MailIcon className="h-4 w-4" />}
              error={errors.email}
              autoComplete="email"
              type="email"
            />
          </FormField>

          <FormField label="Mobile number">
            <Input
              value={general.phone}
              onChange={(e) => setGeneral({ ...general, phone: e.target.value })}
              placeholder="+44 7700 900000"
              inputMode="tel"
              autoComplete="tel"
            />
          </FormField>

          <FormField label="Company">
            <Input
              value={general.company}
              onChange={(e) => setGeneral({ ...general, company: e.target.value })}
              placeholder="Acme Co."
              leftIcon={<BuildingIcon className="h-4 w-4" />}
              autoComplete="organization"
            />
          </FormField>

          <FormField label="Website" error={errors.website}>
            <Input
              value={general.website}
              onChange={(e) => setGeneral({ ...general, website: e.target.value })}
              placeholder="acme.com"
              leftIcon={<Link2Icon className="h-4 w-4" />}
              inputMode="url"
              error={errors.website}
            />
          </FormField>

          <FormField label="Subject" required error={errors.subject}>
            <Select
              value={general.subject}
              onChange={(e) => setGeneral({ ...general, subject: e.target.value })}
              placeholder="Select a subject"
              options={[
                { value: "partnership", label: "Partnership / Business Development" },
                { value: "press", label: "Press / Media" },
                { value: "careers", label: "Careers / Jobs" },
                { value: "support", label: "Technical Support" },
                { value: "billing", label: "Billing / Payments" },
                { value: "feedback", label: "Feedback / Suggestions" },
                { value: "other", label: "Other" },
              ]}
              error={errors.subject}
            />
          </FormField>

          <FormField label="Message" required error={errors.message}>
            <Textarea
              value={general.message}
              onChange={(e) => setGeneral({ ...general, message: e.target.value })}
              placeholder="How can we help?"
              minRows={5}
              error={errors.message}
            />
          </FormField>
        </div>
      )}

      <Button type="submit" variant="primary" size="lg" disabled={status === "submitting"} className="w-full">
        {status === "submitting"
          ? "Sending…"
          : enquiryType === "brand"
            ? "Send your enquiry →"
            : enquiryType === "influencer"
              ? "Join the network →"
              : "Send your message →"}
      </Button>

      <p className="text-xs text-text-tertiary">
        By submitting, you agree that we may use your details to respond to your enquiry. See our{" "}
        <a
          href="/privacy-policy"
          className="text-brand-600 dark:text-brand-400 hover:underline"
        >
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}