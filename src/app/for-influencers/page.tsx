import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import {
  UsersIcon,
  ShieldIcon,
  TrendingUpIcon,
  MailIcon,
  CheckIcon,
  ArrowRightIcon,
} from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "For Influencers | Influencer Marketing Agency",
  description:
    "Your content deserves the right opportunities. We connect creators with brands that align with their niche, audience and values. Let us handle the outreach, negotiations and campaign coordination while you focus on creating great content.",
  openGraph: {
    title: "For Influencers | CALLBACX MARKETING",
    description:
      "Your content deserves the right opportunities. We connect creators with brands that align with their niche, audience and values. Let us handle the outreach, negotiations and campaign coordination while you focus on creating great content.",
    type: "website",
  },
};

const benefits = [
  {
    icon: <UsersIcon />,
    title: "We Find the Right Brands",
    description: "We identify and approach brands that align with your content, audience and personal style.",
    details: [
      "Brand research and sourcing",
      "Partnership opportunities",
      "Audience and niche alignment",
      "Long-term brand relationships",
    ],
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
          d="M13.19 8.688a4 4 0 011.242 7.244l-4.5 4.5a4 4 0 01-5.656-5.656l1.91-1.91M10.81 15.312a4 4 0 01-1.242-7.244l4.5-4.5a4 4 0 015.656 5.656l-1.91 1.91"
        />
      </svg>
    ),
    title: "We Negotiate on Your Behalf",
    description:
      "We handle partnership discussions and negotiate the terms of your collaborations, including rates and deliverables.",
    details: [
      "Rate negotiation",
      "Content deliverables",
      "Usage rights",
      "Payment terms and timelines",
    ],
  },
  {
    icon: <ShieldIcon />,
    title: "We Manage Your Campaigns",
    description:
      "We coordinate the details of your brand collaborations, keeping communication and campaign delivery organised.",
    details: [
      "Campaign briefs",
      "Brand communication",
      "Content coordination and approvals",
      "Publishing schedules",
    ],
  },
  {
    icon: <TrendingUpIcon />,
    title: "We Help You Understand Your Results",
    description:
      "We review available campaign performance data and provide insights into how your collaborations perform.",
    details: [
      "Reach and engagement analysis",
      "Campaign performance reports",
      "Audience insights",
      "Recommendations for future collaborations",
    ],
  },
];

const howItWorks = [
  {
    number: "01",
    title: "Introduce Yourself",
    description:
      "Submit your details through our influencer enquiry form. Tell us about your content, audience and social media platforms.",
    icon: <MailIcon />,
  },
  {
    number: "02",
    title: "We Review Your Profile",
    description:
      "Our team reviews your content, audience, niche and suitability for potential brand partnerships.",
    icon: <UsersIcon />,
  },
  {
    number: "03",
    title: "We Find Opportunities",
    description:
      "When a suitable opportunity arises, we contact you, discuss the campaign and negotiate the partnership terms.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" strokeWidth={1.8} />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 21l-4.35-4.35" />
      </svg>
    ),
  },
  {
    number: "04",
    title: "Create & Collaborate",
    description:
      "Once the partnership is agreed, we coordinate the campaign and keep you informed throughout the process.",
    icon: <ShieldIcon />,
  },
  {
    number: "05",
    title: "Complete Your Campaign",
    description: "Deliver the agreed content and receive payment according to the terms of your partnership agreement.",
    icon: <TrendingUpIcon />,
  },
];

export default function ForInfluencersPage() {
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
        <PageHero
          title="Get Brand Deals Without Chasing Brands."
          description="Your content deserves the right opportunities. We connect creators with brands that align with their niche, audience and values. Let us handle the outreach, negotiations and campaign coordination while you focus on creating great content."
          imagePosition="none"
          removeBottomPadding
        />

        <Section padding="lg" id="benefits">
          <SectionTitle title="Why Influencers Work With Callbacx" textAlign="center" />
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 lg:gap-5">
            {benefits.map((cap) => (
              <div
                key={cap.title}
                className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5 shadow-sm hover:shadow-xl hover:-translate-y-0.5 hover:border-brand-200 dark:border-neutral-800 dark:hover:border-brand-800 transition-all duration-300"
              >
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-all duration-300 group-hover:scale-105 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600 dark:bg-brand-950/40 dark:text-brand-400 dark:ring-brand-900/50">
                  {cap.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base sm:text-lg font-semibold text-text-primary group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {cap.title}
                  </h3>
                  <p className="mt-1 text-sm text-text-secondary leading-relaxed">{cap.description}</p>
                  {cap.details && cap.details.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {cap.details.map((detail) => (
                        <li
                          key={detail}
                          className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-2.5 py-1 text-xs font-medium text-text-secondary ring-1 ring-border-subtle dark:ring-neutral-800"
                        >
                          <CheckIcon className="h-3 w-3 text-sage-600 dark:text-sage-400" />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center self-start rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600 dark:bg-brand-950/40 dark:text-brand-400 dark:ring-brand-900/50">
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Section padding="lg" bg="subtle" id="process">
          <SectionTitle
            id="process-heading"
            title="How It Works for Influencers"
            description="A straightforward process to help you access relevant brand opportunities."
            textAlign="center"
          />
          <ProcessSteps steps={howItWorks} orientation="vertical" className="mt-12" />
        </Section>

        <Section padding="lg" id="cta">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-brand-700 p-10 lg:p-16 text-center text-neutral-0 shadow-lg shadow-brand">
            <div className="pointer-events-none absolute -top-16 -right-10 h-64 w-64 rounded-full bg-accent-500/20 blur-3xl" aria-hidden="true" />
            <div className="relative z-10">
              <h2 className="text-h2 font-bold mb-4">Want Us to Connect You With Brands?</h2>
              <p className="text-brand-100 mb-4 max-w-xl mx-auto leading-relaxed">
                Tell us about yourself, your content and the brands you'd love to work with.
              </p>
              <p className="text-brand-100 mb-8 max-w-xl mx-auto leading-relaxed">
                Submit your details and let our team explore potential collaboration opportunities with you.
              </p>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-2 border-white bg-white text-brand-700 hover:border-white hover:bg-brand-50 hover:text-brand-700 dark:border-white dark:bg-white dark:text-brand-700"
              >
                <Link href="/for-influencers/apply">Become a Callbacx Creator</Link>
              </Button>
            </div>
          </div>
        </Section>

        <SiteFooter />
      </main>
    </div>
  );
}