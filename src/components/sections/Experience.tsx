import { Section, Reveal } from "@/components/ui/section";

const roles = [
  {
    title: "Cyber Security Analyst",
    org: "WATI",
    when: "12/2025 — Present",
    where: "Bengaluru",
    points: [
      "Conducted red team engagements and penetration testing across web, API, Android, and iOS platforms, identifying critical vulnerabilities through manual and automated assessment techniques.",
      "Performed cloud security audits to evaluate configurations, access controls, and compliance against industry security benchmarks.",
      "Leveraged tools including Burp Suite, Frida, and custom scripts to simulate real-world attack scenarios and validate remediation effectiveness.",
    ],
  },
  {
    title: "Cyber Security Intern",
    org: "CyberSapiens",
    when: "12/2023 — 05/2024",
    where: "Remote",
    points: [
      "Executed comprehensive Vulnerability Assessment and Penetration Testing (VAPT) across web applications, APIs, network environments, and dynamic thick client applications to proactively identify high-risk security gaps.",
      "Discovered and reported critical vulnerabilities, providing prioritized remediation strategies that enhanced client security posture.",
      "Gained hands-on exposure to AWS cloud security while validating remediation through structured re-testing to ensure effective risk reduction.",
    ],
  },
];

export default function Experience() {
  return (
    <Section id="experience" label="Field work" sub="2023 — present">
      <div className="flex flex-col">
        {roles.map((r, i) => (
          <Reveal key={r.org} delay={i * 0.05}>
            <article className="relative border-l border-line pb-10 pl-7 last:pb-0">
              <span className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-accent shadow-[0_0_0_4px_var(--background)]" />
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-2xl font-semibold tracking-tight">{r.title}</h3>
                <div className="text-right font-mono text-xs text-faint tabular-nums">
                  {r.when}
                  <br />
                  {r.where}
                </div>
              </div>
              <p className="mt-2 font-mono text-sm uppercase tracking-[0.08em] text-accent">{r.org}</p>
              <ul className="mt-4 flex flex-col gap-3">
                {r.points.map((p, j) => (
                  <li key={j} className="relative max-w-2xl pl-4 text-[0.97rem] leading-relaxed text-muted">
                    <span className="absolute left-0 top-[0.65em] h-px w-2.5 bg-accent/60" />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
