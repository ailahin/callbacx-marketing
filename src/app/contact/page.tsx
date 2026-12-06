import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MailIcon } from "@/components/ui/icons";
import { ContactForm } from "./form";

export const metadata: Metadata = {
  title: "Contact Us | CALLBACX MARKETING",
  description:
    "Big ideas start with a conversation. Get in touch with CALLBACX MARKETING for influencer marketing, brand partnerships and creator collaborations.",
  openGraph: {
  title: "Contact Callbacx | Influencer & UGC Campaign Enquiries",
    description:
      "Big ideas start with a conversation. Get in touch with CALLBACX MARKETING for influencer marketing, brand partnerships and creator collaborations.",
    type: "website",
  },
};

export default function ContactPage() {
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
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            {/* Left: headline, visual, contact details */}
            <div className="space-y-8">
              <div className="space-y-4">
                <span className="inline-flex items-center rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700 ring-1 ring-brand-200/60 dark:bg-brand-950/40 dark:text-brand-300 dark:ring-brand-800/50">
                  Let's connect
                </span>
                <h1 className="text-display-lg font-bold text-text-primary tracking-tight leading-snug">
                  Big ideas start with a conversation.
                </h1>
                <h2 className="text-h3 font-semibold text-text-primary">Let's make something happen.</h2>
                <p className="text-lg text-text-secondary leading-relaxed max-w-lg">
                  Whether you're a brand ready to grow or a creator looking for exciting partnerships, this is where
                  it starts.
                </p>
              </div>

              <a
                href="mailto:hello@callbacxmarketing.com"
                className="inline-flex items-center gap-3 rounded-xl border border-border-subtle bg-surface px-4 py-3 shadow-sm hover:border-brand-300 hover:shadow transition-all dark:border-neutral-800"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400">
                  <MailIcon className="h-5 w-5" />
                </span>
                <span className="text-base font-medium text-text-primary">hello@callbacxmarketing.com</span>
              </a>

              <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-border-subtle shadow-sm dark:border-neutral-800">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.openai.com/static-rsc-4/xgNCtMzRqxwmDFux2XWNLE_9f5uL_uFjyF1T4YVxPkBZjfF5Sak0VfFbt0M5qei_6gYHB_ydj1mAisyryK4ROMcOqm-2WIs-Cd9uEhY0HCV54YVWvaoRKcDm0HsuhFHFYv7NgC6hDYGFPYlYyl4T3WrvnLhbR3HzxlA5ZdsnT3M?purpose=inline"
                  alt="Callbacx Marketing"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-sm dark:border-neutral-800">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-text-primary mb-4">
                  Prefer email?
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-text-tertiary">General enquiries</p>
                    <a
                      href="mailto:hello@callbacxmarketing.com"
                      className="font-medium text-brand-600 dark:text-brand-400 hover:underline break-all"
                    >
                      hello@callbacxmarketing.com
                    </a>
                  </div>
                  <div>
                    <p className="text-text-tertiary">Press &amp; partnerships</p>
                    <a
                      href="mailto:press@callbacxmarketing.com"
                      className="font-medium text-brand-600 dark:text-brand-400 hover:underline break-all"
                    >
                      press@callbacxmarketing.com
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: form */}
            <div className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-sm dark:border-neutral-800">
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}