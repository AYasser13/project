import Link from "next/link";

import { Button } from "@zmall/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { SiteFooter } from "~/app/_components/site-footer";
import { SiteHeader } from "~/app/_components/site-header";

export default function DocsPage() {
  const snippet = `<script
  src="https://cdn.z-mall.com/widget/v1/loader.js"
  data-store-id="YOUR_STORE_ID"
  data-public-key="YOUR_PUBLIC_KEY"
  data-theme="auto"
  data-placement="pdp">
</script>`;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="font-display text-4xl font-bold text-navy">
          Documentation
        </h1>
        <p className="mt-3 text-lg text-slate">
          Everything you need to install and configure the Z-Mall widget.
        </p>

        <div className="mt-12 flex flex-col gap-8">
          {/* Quick start */}
          <section>
            <h2 className="font-display text-2xl font-bold text-navy">
              Quick Start
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              Adding Z-Mall to your store takes less than 5 minutes. Copy the
              snippet below and paste it into your product page template.
            </p>

            <div className="mt-6 overflow-hidden rounded-[14px] border border-sand bg-navy shadow-sm">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                <span className="text-xs text-beige/60">HTML</span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-beige/70 hover:text-white"
                >
                  Copy
                </Button>
              </div>
              <pre className="overflow-x-auto p-6 text-sm leading-relaxed text-beige/90">
                <code>{snippet}</code>
              </pre>
            </div>
          </section>

          {/* Attributes */}
          <section>
            <h2 className="font-display text-2xl font-bold text-navy">
              Snippet Attributes
            </h2>
            <div className="mt-4">
              <Card>
                <CardContent className="pt-5">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-sand text-left">
                        <th className="pb-3 pr-4 font-semibold text-navy">
                          Attribute
                        </th>
                        <th className="pb-3 pr-4 font-semibold text-navy">
                          Required
                        </th>
                        <th className="pb-3 font-semibold text-navy">
                          Description
                        </th>
                      </tr>
                    </thead>
                    <tbody className="text-slate">
                      <AttrRow
                        attr="data-store-id"
                        required
                        desc="Your unique store identifier from the dashboard."
                      />
                      <AttrRow
                        attr="data-public-key"
                        required
                        desc="Public API key (safe for browser use)."
                      />
                      <AttrRow
                        attr="data-theme"
                        desc='Widget theme: "auto", "light", "dark", or "brand".'
                      />
                      <AttrRow
                        attr="data-placement"
                        desc='Where to show: "pdp" (product page) or "cart".'
                      />
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Theme modes */}
          <section>
            <h2 className="font-display text-2xl font-bold text-navy">
              Theme Modes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate">
              The widget supports four theme modes. In{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-navy">
                brand
              </code>{" "}
              mode the accent colour is derived from your site&apos;s{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-navy">
                meta theme-color
              </code>{" "}
              tag.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(["auto", "light", "dark", "brand"] as const).map((mode) => (
                <Card key={mode}>
                  <CardContent className="flex flex-col items-center gap-2 pt-5">
                    <div
                      className={`h-8 w-8 rounded-full ${
                        mode === "dark" ? "bg-navy" : mode === "brand" ? "bg-copper" : "bg-ivory"
                      } border border-sand`}
                    />
                    <span className="text-sm font-medium text-navy">
                      {mode}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Widget demo link */}
          <section>
            <Card className="border-copper/30">
              <CardHeader>
                <CardTitle>Live Widget Demo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate">
                  See the widget rendered on a mock product page with placeholder
                  scores.
                </p>
                <div className="mt-4">
                  <Link href="/docs/widget-demo">
                    <Button size="sm">View Widget Demo</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function AttrRow(props: {
  attr: string;
  required?: boolean;
  desc: string;
}) {
  return (
    <tr className="border-b border-sand last:border-0">
      <td className="py-3 pr-4">
        <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-navy">
          {props.attr}
        </code>
      </td>
      <td className="py-3 pr-4 text-xs">
        {props.required ? (
          <span className="font-semibold text-copper">Yes</span>
        ) : (
          <span className="text-slate">No</span>
        )}
      </td>
      <td className="py-3 text-sm">{props.desc}</td>
    </tr>
  );
}
