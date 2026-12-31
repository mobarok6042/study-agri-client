import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SplitText from "@/components/fx/SplitText.jsx";
import SpotlightCard from "@/components/fx/SpotlightCard.jsx";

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
          <span className="block text-sm font-bold uppercase tracking-widest text-[#36a269]">Our Purpose</span>
          <SplitText
            text="Mission & Vision"
            tag="h2"
            splitType="chars"
            delay={30}
            className="mt-2 block text-3xl font-bold text-brand md:text-4xl"
          />
        </header>

        <div className="grid gap-8 md:grid-cols-2">
          {items.map((item) => (
            <SpotlightCard
              key={item.title}
              theme="light"
              style={{ padding: "24px 0" }}
              className="flex h-full flex-col gap-4 rounded-xl"
            >
                <CardHeader>
                  <div className="text-4xl" aria-hidden="true">{item.icon}</div>
                  <CardTitle className="text-2xl text-brand">{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">{item.text}</CardContent>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
