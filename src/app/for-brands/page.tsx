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
  TargetIcon,
  LinkIcon,
  ShieldIcon,
  TrendingUpIcon,
  MailIcon,
  CheckIcon,
  ArrowRightIcon,
} from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "For Brands | Influencer Marketing Agency",
  description:
    "Scroll-stopping creator campaigns without agency bloat. From UGC starter packs to full-scale influencer launches.",
  openGraph: {
    title: "For Brands | CALLBACX MARKETING",
    description:
      "Scroll-stopping creator campaigns without agency bloat. From UGC starter packs to full-scale influencer launches.",
    type: "website",
  },
};

const benefits = [
  {
    icon: <UsersIcon />,
    title: "The Right Influencers",
    description:
      "We research and identify creators who align with your brand, target audience and campaign objectives.",
    details: [
      "Influencer sourcing and research",
      "Audience demographics and analysis",
      "Engagement assessment",
      "Brand suitability and safety",
    ],
  },
  {
    icon: <LinkIcon />,
    title: "Professional Partnership Negotiation",
    description:
      "We handle communication and negotiations to establish partnerships that work for your brand.",
    details: [
      "Influencer rate negotiation",
      "Deliverables and campaign terms",
      "Content usage rights",
      "Campaign timelines",
    ],
  },
  {
    icon: <ShieldIcon />,
    title: "Complete Campaign Management",
    description:
      "We coordinate every stage of your campaign, ensuring smooth communication and delivery from start to finish.",
    details: [
      "Campaign planning and creative briefs",
      "Creator communication",
      "Content review and approvals",
      "Publishing coordination",
    ],
  },
  {
    icon: <TrendingUpIcon />,
    title: "Performance & Insights",
    description:
      "We evaluate campaign results and provide clear reports to help you understand performance and make informed marketing decisions.",
    details: [
      "Reach and engagement analysis",
      "Click and conversion tracking",
      "Campaign performance reports",
      "Recommendations for future campaigns",
    ],
  },
];

const howItWorks = [
  {
    number: "01",
    title: "Tell Us About Your Brand",
    description: "Contact us with your campaign objectives, target audience, budget and timeline.",
    icon: <MailIcon />,
  },
  {
    number: "02",
    title: "Receive Your Campaign Proposal",
    description:
      "We research suitable creators and present partnership recommendations based on your requirements.",
    icon: <UsersIcon />,
  },
  {
    number: "03",
    title: "Approve & Establish Partnerships",
    description:
      "Once you approve the proposal, we negotiate rates, agree deliverables and coordinate the necessary agreements.",
    icon: <LinkIcon />,
  },
  {
    number: "04",
    title: "Launch & Manage Your Campaign",
    description:
      "We coordinate creators, content, approvals and publishing, keeping you informed throughout the campaign.",
    icon: <ShieldIcon />,
  },
  {
    number: "05",
    title: "Review Your Results",
    description: "Receive a campaign performance report with key metrics, insights and recommendations.",
    icon: <TrendingUpIcon />,
  },
];

export default function ForBrandsPage() {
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
          title="Scroll-Stopping Creator Campaigns Without the Agency Bloat."
          description="From £500 UGC starter packs to full-scale influencer launches, we source, brief, contract, and manage vetted creators so your team gets ready-to-run ads in 14 days."
          imagePosition="none"
          removeBottomPadding
        />
        <Section padding="md" id="cta-top">
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" variant="primary">
              <Link href="/contact">Book a 15-Min Discovery Call</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#packages">View Starter Packages</Link>
            </Button>
          </div>
        </Section>

        <Section padding="lg" id="benefits">
          <SectionTitle title="Why Brands Choose Callbacx" textAlign="center" />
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
            title="How It Works for Brands"
            description="A straightforward process. One dedicated team managing your influencer partnerships."
            textAlign="center"
          />
          <ProcessSteps steps={howItWorks} orientation="vertical" className="mt-12" />
        </Section>

        <Section padding="lg" id="trust">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
            <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-300">UK ASA &amp; CAP Code Compliant</h3>
            <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">
              Every campaign strictly follows UK ASA &amp; CAP Code disclosure rules, protecting your brand from fines and reputation risk.
            </p>
          </div>
        </Section>

        <Section padding="lg" id="cta">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-brand-700 p-10 lg:p-16 text-center text-neutral-0 shadow-lg shadow-brand">
            <div className="pointer-events-none absolute -top-16 -right-10 h-64 w-64 rounded-full bg-accent-500/20 blur-3xl" aria-hidden="true" />
            <div className="relative z-10">
              <h2 className="text-h2 font-bold mb-4">Ready to Grow Your Brand?</h2>
              <p className="text-brand-100 mb-4 max-w-xl mx-auto leading-relaxed">
                Let's find the right creators to bring your brand closer to the people who matter.
              </p>
              <p className="text-brand-100 mb-8 max-w-xl mx-auto leading-relaxed">
                Tell us about your goals, and our team will take it from there.
              </p>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-2 border-white bg-white text-brand-700 hover:border-white hover:bg-brand-50 hover:text-brand-700 dark:border-white dark:bg-white dark:text-brand-700"
              >
                <Link href="/contact">Get in Touch</Link>
              </Button>
            </div>
          </div>
        </Section>

        <SiteFooter />
      </main>
    </div>
  );
}