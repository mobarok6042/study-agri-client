import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const items = [
  {
    icon: "🎯",
    title: "Our Mission",
    text: "To make animal nutrition knowledge simple and accessible, helping students, farmers, and communities feed their animals in ways that are healthy, affordable, and environmentally responsible.",
  },
  {
    icon: "🔭",
    title: "Our Vision",
    text: "A future where every farm, big or small, uses smart and sustainable feeding practices, so animals thrive and food systems stay strong for generations to come.",
  },
];

export default function MissionVision() {
  return (
    <section id="mission" className="bg-muted py-20">
      <div className="mx-auto w-[min(1140px,92%)]">
        <header className="mb-12 text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-[#36a269]">Our Purpose</span>
          <h2 className="mt-2 text-3xl font-bold text-[#0f3d2e] md:text-4xl">Mission & Vision</h2>
        </header>

        <div className="grid gap-8 md:grid-cols-2">
          {items.map((item) => (
            <Card key={item.title} className="p-2">
              <CardHeader>
                <div className="text-4xl" aria-hidden="true">{item.icon}</div>
                <CardTitle className="text-2xl text-[#0f3d2e]">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">{item.text}</CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
