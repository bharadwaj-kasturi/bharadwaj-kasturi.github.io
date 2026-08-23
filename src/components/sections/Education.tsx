import { Section, Reveal } from "@/components/ui/section";

const education = [
  {
    degree: "PG in Cyber Security and Digital Forensics",
    inst: "Rashtriya Raksha University, Gujarat",
    score: "9.0 CGPA",
    year: "2025",
  },
  {
    degree: "Bachelor of Forensic Science",
    inst: "Parul University, Gujarat",
    score: "7.17 CGPA",
    year: "2023",
  },
];

export default function Education() {
  return (
    <Section id="education" label="Education" sub={"Cyber security &\nforensic science"}>
      <ul className="flex flex-col">
        {education.map((e, i) => (
          <Reveal key={e.degree} delay={i * 0.05}>
            <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-5 first:border-t-0 first:pt-0">
              <div>
                <strong className="block text-[1.02rem] font-semibold tracking-tight">{e.degree}</strong>
                <span className="mt-1 block font-mono text-sm text-faint">{e.inst}</span>
              </div>
              <div className="text-right font-mono text-sm text-accent tabular-nums">
                {e.score}
                <span className="mt-1 block font-normal text-faint">{e.year}</span>
              </div>
            </li>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
