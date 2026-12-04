import Hero from "@/components/Hero.jsx";
import AnimalFood from "@/components/AnimalFood.jsx";
import NutritionChart from "@/components/NutritionChart.jsx";
import FAQ from "@/components/FAQ.jsx";
import MissionVision from "@/components/MissionVision.jsx";
import Contact from "@/components/Contact.jsx";

export default function Home() {
  return (
    <>
      <Hero />
      <AnimalFood />
      <NutritionChart />
      <FAQ />
      <MissionVision />
      <Contact />
    </>
  );
}
