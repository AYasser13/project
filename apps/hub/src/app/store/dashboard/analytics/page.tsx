import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

export default function AnalyticsPage() {
  return (
    <>
      <h1 className="font-display text-2xl font-bold text-navy">Analytics</h1>
      <p className="mt-1 text-sm text-slate">
        Widget performance and score insights for your store.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Impressions */}
        <Card>
          <CardHeader>
            <CardTitle>Widget Impressions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-sand text-sm text-slate">
              Time-series chart placeholder
            </div>
          </CardContent>
        </Card>

        {/* Score distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Final Score Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-sand text-sm text-slate">
              Histogram placeholder
            </div>
          </CardContent>
        </Card>

        {/* Top risk products */}
        <Card>
          <CardHeader>
            <CardTitle>High Risk Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {[
                { name: "Wide-leg Trousers", risk: 72 },
                { name: "Cropped Blazer", risk: 65 },
                { name: "Asymmetric Dress", risk: 61 },
              ].map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between border-b border-sand py-2 last:border-0"
                >
                  <span className="text-sm text-navy">{p.name}</span>
                  <span className="rounded bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                    Risk {p.risk}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Feedback summary */}
        <Card>
          <CardHeader>
            <CardTitle>Shopper Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-navy">86%</p>
                <p className="text-xs text-slate">Score helpful</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-navy">74%</p>
                <p className="text-xs text-slate">Fit was OK</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-navy">12%</p>
                <p className="text-xs text-slate">Too small</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
