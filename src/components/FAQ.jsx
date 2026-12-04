import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { faqs } from "@/data.js";

export default function FAQ() {
  return (
    <section id="faq" className="py-20">
      <div className="mx-auto w-[min(760px,92%)]">
        <header className="mb-10 text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-[#36a269]">FAQ</span>
          <h2 className="mt-2 text-3xl font-bold text-[#0f3d2e] md:text-4xl">
            Frequently Asked Questions
          </h2>
        </header>

        <Accordion defaultValue={["faq-0"]}>
          {faqs.map((item, i) => (
            <AccordionItem key={item.q} value={`faq-${i}`}>
              <AccordionTrigger className="text-left text-base font-semibold text-[#0f3d2e]">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
