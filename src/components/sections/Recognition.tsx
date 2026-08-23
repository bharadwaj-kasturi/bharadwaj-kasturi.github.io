import { Section, Reveal } from "@/components/ui/section";

const wins = [
  {
    title: "Hall of Fame recognitions",
    body: "Earned multiple Hall of Fame recognitions from leading global organizations for responsible security disclosures.",
  },
  {
    title: "1st place, Capture The Flag",
    body: "Secured first place in a CTF competition, demonstrating strong offensive security skills.",
  },
];

export default function Recognition() {
  return (
    <Section id="recognition" label="Recognition" sub={"Disclosure &\ncompetition"}>
      <div className="grid gap-5 sm:grid-cols-2">
        {wins.map((w, i) => (
          <Reveal key={w.title} delay={i * 0.05}>
            <article className="h-full rounded-r-lg border border-l-2 border-line border-l-accent bg-surface px-6 py-6 transition-colors hover:border-accent/50">
              <h3 className="mb-2 font-semibold">{w.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{w.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
