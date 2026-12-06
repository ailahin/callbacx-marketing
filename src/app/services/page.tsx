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
  title: "Influencer Marketing Services | Callbacx (UGC, Seeding, Campaigns)",
  description:
    "Callbacx Marketing is a full-service influencer marketing agency. We help brands build meaningful partnerships with creators through strategic influencer sourcing, professional negotiation and complete campaign management.",
  openGraph: {
    title: "Our Services | CALLBACX MARKETING",
    description:
      "Callbacx Marketing is a full-service influencer marketing agency. We help brands build meaningful partnerships with creators through strategic influencer sourcing, professional negotiation and complete campaign management.",
    type: "website",
  },
};

const services = [
  {
    icon: <UsersIcon />,
    title: "Influencer Marketing",
    description:
      "Reach your target audience through creators who have built genuine relationships with their followers. We identify suitable influencers and manage campaigns aligned with your brand objectives.",
    details: [
      "Influencer research and sourcing",
      "Audience analysis and suitability",
      "Brand safety assessment",
      "Campaign planning and management",
    ],
  },
  {
    icon: <TargetIcon />,
    title: "Influencer Campaign Strategy",
    description:
      "Every successful campaign starts with a clear strategy. We help develop campaign concepts, identify the right approach and coordinate creator-led content to maximise its potential.",
    details: [
      "Campaign concept development",
      "Creative direction and content planning",
      "Trend and audience research",
      "Campaign coordination",
    ],
  },
  {
    icon: <LinkIcon />,
    title: "Brand Partnerships & Collaborations",
    description:
      "We bring brands and influencers together to create valuable commercial partnerships. From initial introductions to final agreements, we manage the relationship and negotiations.",
    details: [
      "Brand and creator matching",
      "Partnership outreach and introductions",
      "Rate and contract negotiation",
      "Partnership coordination",
    ],
  },
  {
    icon: <ShieldIcon />,
    title: "Campaign Management & Reporting",
    description:
      "We oversee campaign delivery, coordinate communication and evaluate performance. Our reporting helps brands understand campaign results and identify opportunities for improvement.",
    details: [
      "Campaign coordination",
      "Content and deliverable management",
      "Performance analysis",
      "Reporting and recommendations",
    ],
  },
];

const howItWorks = [
  {
    number: "01",
    title: "Initial Consultation",
    description: "Tell us about your brand, campaign objectives, target audience and budget.",
    icon: <MailIcon />,
  },
  {
    number: "02",
    title: "Research & Matching",
    description: "We identify suitable creators or brand partners based on your requirements.",
    icon: <UsersIcon />,
  },
  {
    number: "03",
    title: "Negotiation & Planning",
    description: "We manage introductions, negotiate terms and establish campaign deliverables.",
    icon: <LinkIcon />,
  },
  {
    number: "04",
    title: "Campaign Execution",
    description: "We coordinate content, communication, approvals and campaign delivery.",
    icon: <ShieldIcon />,
  },
  {
    number: "05",
    title: "Performance & Reporting",
    description: "We review available campaign data and provide performance reports and recommendations.",
    icon: <TrendingUpIcon />,
  },
];


export default function ServicesPage() {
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
          title="Influencer Marketing That Connects Brands With The Right Audiences."
          description="We help brands build meaningful partnerships with creators through strategic influencer sourcing, professional negotiation and complete campaign management."
          imagePosition="none"
          removeBottomPadding
        />

        <Section padding="lg" id="services" className="pb-4 lg:pb-6">
          <SectionTitle title="What We Offer" textAlign="center" />
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 lg:gap-5">
            {services.map((cap) => (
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

        <Section padding="lg" bg="subtle" id="process" className="pb-4 lg:pb-6">
          <SectionTitle
            id="process-heading"
            title="How We Work"
            description="From the first conversation to the final report, our team manages the entire collaboration process."
            textAlign="center"
          />
          <ProcessSteps steps={howItWorks} orientation="vertical" className="mt-12" />
        </Section>

        <Section padding="lg" id="cta">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-brand-700 p-10 lg:p-16 text-center text-neutral-0 shadow-lg shadow-brand">
            <div className="pointer-events-none absolute -top-16 -right-10 h-64 w-64 rounded-full bg-accent-500/20 blur-3xl" aria-hidden="true" />
            <div className="relative z-10">
              <h2 className="text-h2 font-bold mb-4">Let's Find the Right Service for You</h2>
              <p className="text-brand-100 mb-8 max-w-xl mx-auto leading-relaxed">
                Whether you're looking to launch an influencer campaign, establish brand partnerships or explore new
                collaboration opportunities, our team is ready to help.
              </p>
              <p className="font-semibold mb-8">Get in touch with Callbacx Marketing.</p>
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
