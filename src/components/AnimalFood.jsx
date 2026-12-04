import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { animals } from "@/data.js";

export default function AnimalFood() {
  return (
    <section id="nutrition" className="py-20">
      <div className="mx-auto w-[min(1140px,92%)]">
        <header className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-[#36a269]">
            Animal Food & Nutrition
          </span>
          <h2 className="mt-2 text-3xl font-bold text-[#0f3d2e] md:text-4xl">
            What Each Animal Needs to Eat
          </h2>
          <p className="mt-3 text-muted-foreground">
            Different animals need different nutrients. Here is a simple overview of common feed needs.
          </p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {animals.map((a) => (
            <Card key={a.name} className="border-t-4 border-t-[#36a269] transition-transform hover:-translate-y-1">
              <CardHeader>
                <div className="text-4xl" aria-hidden="true">{a.icon}</div>
                <CardTitle className="text-lg text-[#0f3d2e]">{a.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>
                  <strong className="text-foreground">Main feed:</strong> {a.feed}
                </p>
                <p>
                  <strong className="text-foreground">Key nutrients:</strong> {a.nutrients}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
