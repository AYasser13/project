import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@zmall/ui/button";
import { Card, CardContent } from "@zmall/ui/card";
import { Logo } from "@zmall/ui/logo";

import { SiteFooter } from "~/app/_components/site-footer";
import { SiteHeader } from "~/app/_components/site-header";
import { getCurrentUser } from "~/server/auth/session";

export default async function LandingPage() {
  const user = await getCurrentUser();

  if (user) {
    const role = String(user.role ?? "").trim().toUpperCase();

    if (role === "OWNER") {
      redirect("/store/dashboard");
    }

    redirect("/profile");
  }

  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <HowItWorksSection />
        <ValueSection />
        <IntegrationSection />
        <PricingSection />
      </main>
      <SiteFooter />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */



function HeroSection() {
  return (
    <section className="bg-ivory">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-16 px-6 py-24 lg:flex-row lg:py-32">
        {/* Copy */}
        <div className="flex max-w-xl flex-col gap-6 text-center lg:text-left">
          <h1 className="font-display text-4xl font-bold leading-tight text-navy sm:text-5xl lg:text-6xl">
            Fit-aware scoring for every product page
          </h1>
          <p className="text-lg leading-relaxed text-slate">
            Z-Mall installs as a single script tag and shows shoppers
            personalised fit, risk and match scores — reducing returns and
            boosting conversion for fashion stores.
          </p>
          <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link href="/auth/signup">
              <Button size="lg">Start Free Trial</Button>
            </Link>
            <Link href="/docs/widget-demo">
              <Button variant="secondary" className="py-5.5">
                  View Widget Demo
              </Button>
            </Link>
          </div>
        </div>

        {/* Widget preview mock */}
        <div className="w-full max-w-sm">
          <WidgetPreviewMock />
        </div>
      </div>
    </section>
  );
}

function WidgetPreviewMock() {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-sand bg-white px-5 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo size="sm" className="text-base" />
            <span className="text-xs text-slate">Size Advisor</span>
          </div>
          <span className="rounded-md bg-copper/10 px-2 py-0.5 text-xs font-semibold text-copper">
            82 / 100
          </span>
        </div>
      </div>
      <CardContent className="grid grid-cols-2 gap-4 pt-4">
        <ScoreTile label="Fit Score" value={88} color="#059669" />
        <ScoreTile label="Risk" value={15} color="#D97706" />
        <ScoreTile label="Match" value={76} color="#0B1F3B" />
        <ScoreTile label="Final" value={82} color="#B86B3D" />
      </CardContent>
      <div className="border-t border-sand px-5 py-3">
        <p className="text-xs leading-relaxed text-slate">
          Size M recommended · Good fit for athletic build · Low risk — size
          chart available
        </p>
      </div>
    </Card>
  );
}

function ScoreTile(props: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg bg-ivory px-3 py-3">
      <span className="text-2xl font-bold" style={{ color: props.color }}>
        {props.value}
      </span>
      <span className="text-xs text-slate">{props.label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  How it works                                                       */
/* ------------------------------------------------------------------ */
function HowItWorksSection() {
  const steps = [
    {
      step: "01",
      title: "Install the snippet",
      description:
        "Add a single script tag to your store. Takes under 5 minutes with any platform.",
    },
    {
      step: "02",
      title: "Shoppers browse",
      description:
        "The widget detects product pages automatically and extracts size and style data.",
    },
    {
      step: "03",
      title: "Scores appear",
      description:
        "Each shopper sees personalised fit, risk and match scores — right on the product page.",
    },
  ];

  return (
    <section className="border-t border-sand bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center font-display text-3xl font-bold text-navy">
          How it works
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-center text-base text-slate">
          Three steps to fit-aware product pages.
        </p>

        <div className="mt-16 grid gap-12 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.step} className="flex flex-col gap-4">
              <span className="font-display text-4xl font-bold text-copper/30">
                {s.step}
              </span>
              <h3 className="text-lg font-semibold text-navy">{s.title}</h3>
              <p className="text-sm leading-relaxed text-slate">
                {s.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Value blocks                                                       */
/* ------------------------------------------------------------------ */
function ValueSection() {
  const values = [
    {
      title: "Reduce returns",
      description:
        "Shoppers pick the right size and fit the first time, cutting costly return logistics.",
      metric: "30%",
      metricLabel: "fewer size-related returns",
    },
    {
      title: "Boost confidence",
      description:
        "Transparent scoring removes guesswork and gives shoppers the courage to buy.",
      metric: "2.4x",
      metricLabel: "higher add-to-cart rate",
    },
    {
      title: "Drive revenue",
      description:
        "Better fit confidence means fewer abandoned carts and more completed purchases.",
      metric: "18%",
      metricLabel: "uplift in conversion",
    },
  ];

  return (
    <section className="border-t border-sand bg-ivory py-24">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center font-display text-3xl font-bold text-navy">
          Why stores choose Z-Mall
        </h2>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {values.map((v) => (
            <Card key={v.title}>
              <CardContent className="flex flex-col gap-4 pt-6">
                <span className="font-display text-3xl font-bold text-copper">
                  {v.metric}
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-slate">
                  {v.metricLabel}
                </span>
                <h3 className="text-lg font-semibold text-navy">{v.title}</h3>
                <p className="text-sm leading-relaxed text-slate">
                  {v.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Integration                                                        */
/* ------------------------------------------------------------------ */
function IntegrationSection() {
  const snippet = `<script
  src="https://cdn.z-mall.com/widget/v1/loader.js"
  data-store-id="YOUR_STORE_ID"
  data-public-key="YOUR_PUBLIC_KEY"
  data-theme="auto"
  data-placement="pdp">
</script>`;

  return (
    <section className="border-t border-sand bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center font-display text-3xl font-bold text-navy">
          One snippet. Any platform.
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-center text-base text-slate">
          Drop a single script tag into your store — Shopify, WooCommerce,
          custom builds, anything.
        </p>

        <div className="mt-12 overflow-hidden rounded-[14px] border border-sand bg-navy shadow-md">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
            <span className="h-3 w-3 rounded-full bg-red-400/80" />
            <span className="h-3 w-3 rounded-full bg-amber-400/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
            <span className="ml-3 text-xs text-beige/50">
              your-store.html
            </span>
          </div>
          <pre className="overflow-x-auto p-6 text-sm leading-relaxed text-beige/90">
            <code>{snippet}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Pricing preview                                                    */
/* ------------------------------------------------------------------ */
function PricingSection() {
  const tiers = [
    {
      name: "Starter",
      price: "Free",
      description: "For small stores getting started",
      features: [
        "Up to 1,000 widget loads / mo",
        "Basic scoring",
        "Email support",
      ],
      btnName:"Get Started",
      btnLink:"/store/signup",
    },
    {
      name: "Growth",
      price: "$79/mo",
      description: "For growing fashion brands",
      features: [
        "Up to 25,000 widget loads / mo",
        "Full scoring + analytics",
        "Priority support",
        "Custom widget theme",
      ],
      highlight: true,
      btnName:"Get Started",
      btnLink:"/store/signup",
    },
    {
      name: "Enterprise",
      price: "Custom",
      description: "For large retailers",
      features: [
        "Unlimited widget loads",
        "Dedicated support",
        "SLA & custom integration",
        "White-label option",
      ],
      btnName:"Coming Soon...",
      btnLink:"/soon",
    },
  ];


  return (
    <section className="border-t border-sand bg-ivory py-24" >
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center font-display text-3xl font-bold text-navy">
          Simple, transparent pricing
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-center text-base text-slate">
          Start free, upgrade as you grow.
        </p>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {tiers.map((t) => (
            <Card
              key={t.name}
              className={
                t.highlight ? "border-copper shadow-md" : undefined
              }
            >
              <CardContent className="flex flex-col gap-4 pt-6">
                {t.highlight && (
                  <span className="w-fit rounded-md bg-copper/10 px-2.5 py-0.5 text-xs font-semibold text-copper">
                    Most popular
                  </span>
                )}
                <h3 className="text-lg font-semibold text-navy">{t.name}</h3>
                <span className="font-display text-3xl font-bold text-foreground">
                  {t.price}
                </span>
                <p className="text-sm text-slate">{t.description}</p>
                <ul className="flex flex-col gap-2 pt-2">
                  {t.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-sm text-slate"
                    >
                      <CheckIcon />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="pt-4">
                  <Link href={t.btnLink} className="w-full">
                    <Button
                      variant={t.highlight ? "primary" : "secondary"}
                      className="w-full"
                    >
                      {t.btnName}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function CheckIcon() {
  return (
    <svg
      className="mt-0.5 h-4 w-4 shrink-0 text-copper"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
