import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { SparklesIcon, MailIcon, GlobeIcon, TargetIcon, UsersIcon, ShieldIcon, TrendingUpIcon, ArrowRightIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "About Us | CALLBACX MARKETING",
  description:
    "CALLBACX is a global influencer marketing agency connecting brands with vetted creators for UGC and influencer campaigns, managed end-to-end.",
  openGraph: {
    title: "About Us | CALLBACX MARKETING",
    description:
      "CALLBACX is a global influencer marketing agency connecting brands with vetted creators for UGC and influencer campaigns, managed end-to-end.",
    type: "website",
  },
};

const pillars = [
  {
    icon: <UsersIcon />,
    title: "We connect",
    description: "We connect brands with the right influencers based on their audience, niche, values and campaign goals.",
    details: ["Audience & niche fit", "Values alignment", "Creator vetting", "Campaign goal matching"],
  },
  {
    icon: <ShieldIcon />,
    title: "We manage",
    description: "We manage negotiations, partnerships and campaigns end-to-end — from first introduction to final delivery.",
    details: ["Partnership development", "Deal negotiation", "Campaign coordination", "Communication management"],
  },
  {
    icon: <TrendingUpIcon />,
    title: "We measure",
    description: "We measure campaign performance and results, delivering clear reports with insights for your next campaign.",
    details: ["Reach & engagement tracking", "Click & conversion reporting", "Performance insights", "Next-campaign recommendations"],
  },
];

export default function AboutPage() {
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
          title="Callbacx is a global marketing agency that connects brands with creators."
          description="We help brands scale with creator content and help creators earn through paid brand partnerships, managed end-to-end."
          imagePosition="none"
          cta={{ label: "Start a Campaign", href: "/contact" }}
        />

        <Section padding="xl" id="story">
          <SectionTitle
            id="story-heading"
            title="Our story"
            description="Woven with intention."
            textAlign="center"
          />
          <div className="mt-12 lg:mt-16 prose-lg text-text-secondary leading-relaxed max-w-3xl mx-auto space-y-6">
            <p>
              CALLBACX is a global marketing agency focused on influencer and UGC campaigns. We connect ambitious
              brands with vetted creators, manage partnerships end-to-end, and deliver ready-to-run content and clear
              reporting.
            </p>
            <p>
              We are an agency, not a marketplace. Our team finds brands, finds influencers, negotiates deals, and
              manages campaigns by email. Brands and influencers do not have dashboards, do not log in, and do not
              discover each other on this website — they contact us, and we manage everything.
            </p>
            <p>
              Every campaign is handled end to end: briefs, negotiation, contracts, content approval, scheduling,
              and reporting. One point of contact, one accountable team.
            </p>
          </div>
        </Section>

        <Section padding="xl" bg="subtle" id="approach">
          <SectionTitle
            id="approach-heading"
            title="Our approach"
            textAlign="center"
          />
          <div className="mt-16 lg:mt-24 grid gap-8 md:grid-cols-4">
            <AgencyValue
              icon={<SparklesIcon />}
              title="Agency, not marketplace"
              description="We do the work of finding, negotiating, and managing — neither brands nor influencers need accounts or dashboards."
            />
            <AgencyValue
              icon={<MailIcon />}
              title="Managed by email"
              description="Campaigns run through direct email coordination, so there is always a person responsible for your campaign."
            />
            <AgencyValue
              icon={<GlobeIcon />}
              title="Transparent by default"
              description="Clear rates, clear contracts, clear reporting — no hidden fees, no opaque algorithms deciding who gets seen."
            />
            <AgencyValue
              icon={<TargetIcon />}
              title="Outcomes first"
              description="Campaigns are built around goals, audience fit, and measurable results, not follower counts alone."
            />
          </div>
        </Section>

        <Section padding="xl" id="pillars">
          <SectionTitle
            id="pillars-heading"
            title="How we work for you"
            description="Three things we do for every brand and creator — everything else supports them."
            textAlign="center"
          />
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-5">
            {pillars.map((cap) => (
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
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {cap.details.map((detail) => (
                      <li
                        key={detail}
                        className="inline-flex items-center rounded-full bg-surface-subtle px-2.5 py-1 text-xs font-medium text-text-secondary ring-1 ring-border-subtle dark:ring-neutral-800"
                      >
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center self-start rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600 dark:bg-brand-950/40 dark:text-brand-400 dark:ring-brand-900/50">
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Section padding="lg" id="cta">
          <div className="rounded-3xl bg-surface border border-border-subtle p-10 lg:p-16 text-center shadow-sm dark:border-neutral-800">
            <h2 className="text-h2 font-bold mb-4 text-text-primary">Ready to work with CALLBACX MARKETING?</h2>
            <p className="text-text-secondary mb-8 max-w-xl mx-auto leading-relaxed">
              Whether you are a brand launching your first campaign or an influencer looking for the right
              partnerships, we would love to hear from you.
            </p>
            <Button asChild size="lg" variant="primary">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </Section>

        <SiteFooter />
      </main>
    </div>
  );
}

function AgencyValue({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="rounded-2xl bg-surface border border-border-subtle p-8 shadow-sm dark:border-neutral-800">
      <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-950/10 flex items-center justify-center text-brand-600 dark:text-brand-400 mb-4">
        {icon}
      </div>
      <h4 className="text-base font-semibold text-text-primary mb-2">{title}</h4>
      <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
    </div>
  );
}
