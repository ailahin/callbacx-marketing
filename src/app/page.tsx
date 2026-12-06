import type { Metadata } from "next";
import Image from "next/image";

import { SiteHeader } from "@/components/layout/SiteHeader";

import { SiteFooter } from "@/components/layout/SiteFooter";

import { Section, SectionGrid } from "@/components/sections/Section";

import { FeatureGrid, FeatureCard } from "@/components/sections/FeatureGrid";

import { ProcessSteps, ProcessStep } from "@/components/sections/ProcessSteps";

import { CTABand, MailCTA } from "@/components/sections/CTABand";

import { StatsSection } from "@/components/sections/FaqSection";

import { SectionTitle } from "@/components/ui/SectionTitle";

import { Button } from "@/components/ui/Button";

import Link from "next/link";

import {

  UsersIcon,

  MailIcon,

  TargetIcon,

  ShieldIcon,

  TrendingUpIcon,

  GlobeIcon,

  MapPinIcon,

  LinkIcon,

  DocumentIcon,

  ImageIcon,

  CheckIcon,

  ArrowRightIcon,

} from "@/components/ui/icons";



export const metadata: Metadata = {

  title: "CALLBACX MARKETING | Influencer Marketing Agency",

  description: "CALLBACX MARKETING is a premium influencer marketing agency. We connect brands with the right influencers, develop and negotiate partnerships, and manage and measure influencer marketing campaigns.",

  keywords: ["influencer marketing agency", "creator partnerships", "brand campaigns", "campaign management", "influencer management", "data reporting", "sustainable marketing"],

  openGraph: {

  title: "Influencer Marketing Agency | Callbacx (UGC & Creator Campaigns)",

    description: "CALLBACX MARKETING is a premium influencer marketing agency. We connect brands with the right influencers, develop and negotiate partnerships, and manage and measure influencer marketing campaigns.",

    type: "website",

  },

};



const capabilities = [

  {

    icon: <UsersIcon />,

    title: "Brand & Influencer Matching",

    description: "We identify and connect brands with creators who align with their audience, niche and campaign objectives.",

    details: ["Audience and niche alignment", "Creator research and vetting", "Brand suitability assessment", "Campaign goal matching"],

  },

  {

    icon: <LinkIcon />,

    title: "Partnership Development",

    description: "We build relationships and create collaboration opportunities between brands and influencers.",

    details: ["Brand and creator outreach", "Partnership introductions", "Deal development", "Long-term relationship building"],

  },

  {

    icon: <ShieldIcon />,

    title: "Campaign Management",

    description: "We manage every stage of the campaign, ensuring clear communication and smooth delivery.",

    details: ["Campaign planning", "Deal and deliverable coordination", "Content coordination and approvals", "Campaign delivery"],

  },

  {

    icon: <TrendingUpIcon />,

    title: "Performance & Reporting",

    description: "We analyse campaign results and provide clear insights to help brands understand performance and improve future campaigns.",

    details: ["Reach and engagement analysis", "Click and conversion tracking", "Campaign performance reports", "Insights and recommendations"],

  },

];

const industries = [

  {

    name: "Fashion & Apparel",

    image: "",

  },

  {

    name: "Beauty & Skincare",

    image: "",

  },

  {

    name: "Food & Beverage",

    image: "",

  },

  {

    name: "Technology & Electronics",

    image: "",

  },

  {

    name: "Fitness & Wellness",

    image: "",

  },

  {

    name: "Travel & Hospitality",

    image: "",

  },

];



const howItWorks = [

  {

    number: "01",

    title: "Get in Touch",

    description: "Tell us about your brand, content or collaboration goals.",

    icon: <MailIcon />,

  },

  {

    number: "02",

    title: "Understand Your Goals",

    description: "We discuss your objectives, target audience, budget and expectations.",

    icon: <TargetIcon />,

  },

  {

    number: "03",

    title: "Find the Right Partners",

    description: "We identify suitable brands or creators, make introductions and negotiate the partnership.",

    icon: <UsersIcon />,

  },

  {

    number: "04",

    title: "Manage & Deliver",

    description: "We coordinate the campaign, oversee delivery and provide performance insights.",

    icon: <TrendingUpIcon />,

  },

];



export default function HomePage() {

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

        {/* Hero */}

        <section className="relative overflow-hidden" aria-labelledby="hero-heading">

          <div className="absolute inset-0 rounded-[3rem] bg-brand-600/40 blur-[100px] -z-10" aria-hidden="true" />

          <div className="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 py-16 lg:py-20 relative z-10">

            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">

              <div className="space-y-6">

                <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-50 to-accent-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-sm ring-1 ring-brand-200/60 dark:from-brand-950/40 dark:to-accent-950/20 dark:text-brand-300 dark:ring-brand-800/50">

                  <span>Premium Influencer Marketing Agency</span>

                </div>

                <h1 id="hero-heading" className="text-display-lg font-bold text-text-primary tracking-tight leading-snug">

                  We Make Brands Go Viral.

                </h1>

                <p className="text-lg text-text-secondary leading-relaxed max-w-lg">

                  We help brands reach the right audiences through creators people trust.

                </p>

                <div className="mt-6 flex flex-col sm:flex-row gap-4">

                  <Button asChild size="lg" variant="primary" className="border-2 border-transparent h-auto p-2 lg:p-2.5">

                    <Link href="/for-brands">Work With Us - For Brands</Link>

                  </Button>

                  <Button asChild size="lg" variant="outline" className="h-auto p-2 lg:p-2.5">

                    <Link href="/for-influencers">Join Callbacx - For Influencers</Link>

                  </Button>

                </div>

                <div className="mt-4 flex items-center gap-3 text-sm text-text-tertiary">

                  <MapPinIcon className="h-4 w-4 text-brand-500 dark:text-brand-400" />

                  <span>UK Based | Creator-First | Strategic Partnerships</span>

                </div>

              </div>



              <div className="relative h-[420px] lg:h-[520px] flex items-center justify-center">

                <div className="relative w-full h-full rounded-3xl overflow-hidden border border-border-subtle shadow-xl ring-1 ring-border-subtle/50">

                  <div className="w-full h-full bg-gradient-to-br from-brand-100 via-brand-50 to-accent-100 dark:from-brand-950/40 dark:via-neutral-900 dark:to-accent-950/30 flex items-center justify-center">

                    <Image
                      src="/images/hero.jpg"
                      alt="Creators collaborating on a brand campaign"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>



        {/* What we do */}

        <Section padding="lg" bg="subtle" id="what-we-do" className="pt-8 lg:pt-10 pb-6 lg:pb-8">

          <SectionTitle

            id="what-we-do-heading"

            title="What We Do"

            titleClassName="text-display-lg text-gradient-brand"

            description="We bring brands and creators together, develop meaningful partnerships and manage influencer campaigns from start to finish."

            textAlign="center"

          />

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 lg:gap-5">

            {capabilities.map((cap) => (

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

                  <p className="mt-1 text-sm text-text-secondary leading-relaxed">

                    {cap.description}

                  </p>

                  {cap.details && cap.details.length > 0 && (

                    <ul className="mt-3 flex flex-wrap gap-1.5">

                      {cap.details.map((detail) => (

                        <li key={detail} className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-2.5 py-1 text-xs font-medium text-text-secondary ring-1 ring-border-subtle dark:ring-neutral-800">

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



        {/* Industries we work with */}

        <Section padding="lg" className="relative overflow-hidden pt-12 lg:pt-20 pb-8 lg:pb-10" id="industries">

          <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-950/30" aria-hidden="true" />

          <SectionTitle

            id="industries-heading"

            title="Industries We Work With"

            titleClassName="text-display-lg text-gradient-brand"

            description="We work across a range of industries, connecting brands with creators who understand their audiences."

            textAlign="center"

          />

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">

            {industries.map((industry) => (

              <div

                key={industry.name}

                className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5 shadow-sm hover:shadow-xl hover:-translate-y-0.5 hover:border-brand-200 dark:border-neutral-800 dark:hover:border-brand-800 transition-all duration-300"

              >

                <div className="relative flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-100 via-brand-50 to-accent-100 text-brand-400 ring-1 ring-inset ring-white/40 transition-transform duration-300 group-hover:scale-105 dark:from-brand-950/50 dark:via-neutral-900 dark:to-accent-950/40 dark:text-brand-500">

                  <ImageIcon className="h-7 w-7" />

                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="text-base sm:text-lg font-semibold text-text-primary group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">

                    {industry.name}

                  </h3>

                  <p className="mt-0.5 text-sm text-text-tertiary">

                    Brand &amp; creator partnerships

                  </p>

                </div>

                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600 dark:bg-brand-950/40 dark:text-brand-400 dark:ring-brand-900/50">

                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />

                </span>

              </div>

            ))}

          </div>

          <p className="mt-8 text-center text-sm text-text-tertiary">

            These are suggested niches, not claims about existing clients or completed campaigns.

          </p>

        </Section>



        {/* Who we work with */}

        <Section padding="lg" id="who-we-work-with" className="pt-10 lg:pt-14 pb-8 lg:pb-10">

          <SectionTitle

            id="who-we-work-with-heading"

            title="Who We Work With"

            description="We work with both brands and creators to build successful influencer partnerships."

            textAlign="center"

          />

          <div className="mt-12 grid gap-6 lg:grid-cols-2">

            <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-brand-200 transition-all duration-300 dark:border-neutral-800 dark:hover:border-brand-800">

              <div className="flex items-center gap-3">

                <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600 dark:bg-brand-950/40 dark:text-brand-400 dark:ring-brand-900/50">

                  <TargetIcon className="h-6 w-6" />

                </span>

                <h3 className="text-xl font-semibold text-text-primary transition-colors group-hover:text-brand-600 dark:group-hover:text-brand-400">For brands</h3>

              </div>

              <p className="mt-4 text-text-secondary leading-relaxed">

                Looking to reach new audiences and strengthen your brand presence? We find suitable creators, negotiate partnerships and manage your campaigns from planning to delivery.

              </p>

              <div className="mt-6">

                <Button asChild size="lg" variant="outline" className="px-8 lg:px-10 lg:h-14">

                  <Link href="/for-brands">See how we work with brands <ArrowRightIcon className="ml-1 h-4 w-4" /></Link>

                </Button>

              </div>

            </div>

            <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-brand-200 transition-all duration-300 dark:border-neutral-800 dark:hover:border-brand-800">

              <div className="flex items-center gap-3">

                <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600 dark:bg-brand-950/40 dark:text-brand-400 dark:ring-brand-900/50">

                  <UsersIcon className="h-6 w-6" />

                </span>

                <h3 className="text-xl font-semibold text-text-primary transition-colors group-hover:text-brand-600 dark:group-hover:text-brand-400">For influencers</h3>

              </div>

              <p className="mt-4 text-text-secondary leading-relaxed">

                Looking to collaborate with brands that align with your content and audience? We help you discover opportunities, negotiate partnerships and manage campaign arrangements.

              </p>

              <div className="mt-6">

                <Button asChild size="lg" variant="outline" className="px-8 lg:px-10 lg:h-14">

                  <Link href="/for-influencers">See how we work with influencers <ArrowRightIcon className="ml-1 h-4 w-4" /></Link>

                </Button>

              </div>

            </div>

          </div>

        </Section>



        {/* Process */}

        <Section padding="xl" bg="subtle" id="process">

          <SectionTitle

            id="process-heading"

            title="How Campaigns Work"

            description="A straightforward process designed to make influencer partnerships easier."

            textAlign="center"

          />

          <ProcessSteps steps={howItWorks} orientation="vertical" />

        </Section>



        {/* CTA */}

        <CTABand

          inverted

          eyebrow="Let's work together"

          title="Ready to Grow Your Brand or Explore New Partnerships?"

          description="Whether you're a brand looking to reach new audiences or a creator seeking meaningful collaborations, Callbacx is ready to help. Let's build something together."

          primary={{

            label: "Contact Us",

            href: "/contact",

            icon: <MailIcon />,

          }}

          secondary={{

            label: "Explore Services",

            href: "/services",

          }}

        />

      </main>

      <SiteFooter />

    </div>

  );

}

