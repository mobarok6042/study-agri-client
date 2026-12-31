import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { animals } from "@/data.js";
import SplitText from "@/components/fx/SplitText.jsx";
import SpotlightCard from "@/components/fx/SpotlightCard.jsx";

export default function AnimalFood() {
  return (
    <section id="nutrition" className="py-20">
      <div className="mx-auto w-[min(1140px,92%)]">
        <header className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-[#36a269]">
            Animal Food & Nutrition
          </span>
          <SplitText
            text="What Each Animal Needs to Eat"
            tag="h2"
            splitType="words"
            delay={60}
            className="mt-2 block text-3xl font-bold text-brand md:text-4xl"
          />
          <p className="mt-3 text-muted-foreground">
            Different animals need different nutrients. Here is a simple overview of common feed needs.
          </p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {animals.map((a) => (
            <SpotlightCard
              key={a.name}
              theme="light"
              style={{ padding: "24px 0" }}
              className="flex h-full flex-col gap-4 rounded-xl border-t-4 border-t-[#36a269] transition-transform hover:-translate-y-1"
            >
                <CardHeader>
                  <div className="text-4xl" aria-hidden="true">{a.icon}</div>
                  <CardTitle className="text-lg text-brand">{a.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    <strong className="text-foreground">Main feed:</strong> {a.feed}
                  </p>
                  <p>
                    <strong className="text-foreground">Key nutrients:</strong> {a.nutrients}
                  </p>
                </CardContent>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
