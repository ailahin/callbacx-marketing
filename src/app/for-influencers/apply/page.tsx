import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { InfluencerApplyForm } from "./apply-form";

export const metadata: Metadata = {
  title: "Influencer Enquiry Form | CALLBACX MARKETING",
  description:
    "Join the Callbacx creator network. Submit your details, content, audience and social links so our team can review your profile for potential brand partnerships.",
};

export default function InfluencerApplyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand-600 focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <span className="inline-flex items-center rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700 ring-1 ring-brand-200/60 dark:bg-brand-950/40 dark:text-brand-300 dark:ring-brand-800/50">
                Join our creator network
              </span>
              <h1 className="mt-4 text-display-lg font-bold text-text-primary tracking-tight leading-snug">
                Influencer Enquiry Form
              </h1>
              <p className="mt-3 text-text-secondary leading-relaxed">
                Submit your details so our team can review your profile and contact you when a suitable brand
                opportunity comes up.
              </p>
            </div>

            <InfluencerApplyForm />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}