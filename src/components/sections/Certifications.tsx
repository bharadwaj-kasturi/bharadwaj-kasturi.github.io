import { ArrowUpRight } from "lucide-react";
import { Section, Reveal } from "@/components/ui/section";

const certs = [
  {
    code: "eJPT",
    name: "eLearnSecurity Junior Penetration Tester",
    issuer: "INE",
    href: "https://certs.ine.com/cdabe7f7-bb72-48ba-a385-bf2210c1a12f#acc.YUr3jhCd",
  },
  {
    code: "CRTA",
    name: "Certified Red Team Analyst",
    issuer: "CyberWarFare Labs",
    note: "Practical proficiency in red team operations, adversary simulation, and attack chain execution.",
    href: "https://labs.cyberwarfare.live/credential/achievement/691f0fee4ae6483961663aa9",
  },
  {
    code: "eWPTX",
    name: "Web Application Penetration Tester eXtreme",
    issuer: "INE",
    note: "Advanced proficiency in web application penetration testing, exploitation, and manual vulnerability chaining.",
    href: "https://certs.ine.com/a2087fe7-2f02-4b5a-918e-c781537a6310#acc.HGvJgZ3k",
  },
];

export default function Certifications() {
  return (
    <Section id="certifications" label="Certifications" sub={"Hands-on,\nexam-verified"}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {certs.map((c, i) => (
          <Reveal key={c.code} delay={(i % 3) * 0.05}>
            <a
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col gap-2.5 rounded-lg border border-line bg-surface p-6 transition-all hover:-translate-y-1 hover:border-accent/50"
            >
              <span className="font-mono text-lg font-medium text-accent">{c.code}</span>
              <h3 className="text-[0.95rem] font-semibold leading-snug">{c.name}</h3>
              <span className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-faint">{c.issuer}</span>
              {c.note && <p className="text-sm leading-relaxed text-muted">{c.note}</p>}
              <span className="mt-auto flex items-center gap-1.5 pt-1 font-mono text-[0.72rem] uppercase tracking-[0.06em] text-accent opacity-75 transition-opacity group-hover:opacity-100">
                Verify credential <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
