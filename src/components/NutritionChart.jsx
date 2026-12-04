import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { feeds, nutrients } from "@/data.js";

export default function NutritionChart() {
  const [active, setActive] = useState("protein");
  const current = nutrients.find((n) => n.key === active);

  // Highest to lowest, so the ranking is easy to scan.
  const sortedFeeds = [...feeds].sort((a, b) => b[active] - a[active]);
  const max = sortedFeeds[0][active];

  return (
    <section id="chart" className="bg-muted py-20">
      <div className="mx-auto w-[min(1140px,92%)]">
        <header className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-[#36a269]">
            Nutrition Value Chart
          </span>
          <h2 className="mt-2 text-3xl font-bold text-[#0f3d2e] md:text-4xl">
            Compare Feed Nutrient Values
          </h2>
          <p className="mt-3 text-muted-foreground">
            Select a nutrient to compare typical values across common feed ingredients.
          </p>
        </header>

        <Card>
          <CardContent className="space-y-8 p-6 md:p-8">
            <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Choose nutrient">
              {nutrients.map((n) => (
                <Button
                  key={n.key}
                  variant={active === n.key ? "default" : "outline"}
                  size="sm"
                  className="rounded-full"
                  aria-pressed={active === n.key}
                  onClick={() => setActive(n.key)}
                >
                  {n.label}
                </Button>
              ))}
            </div>

            <div className="space-y-4" role="img" aria-label={`Bar chart of ${current.label}`}>
              {sortedFeeds.map((f) => {
                const value = f[active];
                const pct = (value / max) * 100;
                return (
                  <div key={f.name} className="grid items-center gap-2 sm:grid-cols-[180px_1fr] sm:gap-4">
                    <span className="text-sm font-semibold">{f.name}</span>
                    <div className="h-9 overflow-hidden rounded-lg bg-accent">
                      <div
                        className="flex h-full items-center justify-end rounded-lg bg-gradient-to-r from-[#36a269] to-[#1f7a4d] pr-3 transition-[width] duration-500"
                        style={{ width: `${pct}%`, minWidth: "4%" }}
                      >
                        <span className="text-sm font-bold text-white">
                          {value}
                          {current.unit}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-center text-xs text-muted-foreground">
              Values are approximate typical figures on a dry-matter basis, for study reference
              only. Check your local feed analysis for exact values.
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
