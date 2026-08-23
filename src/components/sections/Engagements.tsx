import { Section, Reveal } from "@/components/ui/section";

const cards = [
  { name: "Web application assessments", note: "Manual and automated testing of enterprise web platforms across multiple authenticated roles, covering OWASP Top 10 categories and business-logic abuse.", tools: "Burp Suite · manual" },
  { name: "API security testing", note: "Endpoint enumeration and abuse testing against documented and undocumented API surfaces, including authorization and rate-control checks.", tools: "Postman · Burp Suite" },
  { name: "Android application testing", note: "Static and dynamic analysis of release builds — decompilation, local storage and traffic inspection, runtime instrumentation.", tools: "apktool · Frida · Burp Suite" },
  { name: "iOS application testing", note: "IPA analysis and runtime testing of production builds, covering transport security and local data handling.", tools: "Frida · Burp Suite" },
  { name: "Internal network penetration testing", note: "Multi-phase internal assessment run in batches, with automated discovery feeding manual verification and scoped re-testing.", tools: "AutoRecon · Nessus · Nmap" },
  { name: "Red team engagements", note: "Adversary-simulation exercises against production environments, chaining exposures into demonstrable attack paths.", tools: "Cobalt Strike · custom tooling" },
  { name: "Source code review", note: "Static review of application source to trace vulnerable patterns back to the responsible code path.", tools: "SAST · manual review" },
  { name: "Remediation revalidation", note: "Structured re-testing of previously reported issues to confirm fixes hold and that no regressions were introduced.", tools: "Manual verification" },
];

const stacks = [
  {
    title: "High-impact classes identified",
    chips: ["Broken Access Control", "IDOR", "Privilege Escalation", "Server-Side Request Forgery", "Local File Inclusion via SSRF", "Stored & Blind XSS", "XSS via Prototype Pollution", "Race Conditions", "Arbitrary File Write", "Unrestricted File Upload", "Hardcoded Secrets in Client-Side Code", "Insecure Design / Business Logic Abuse", "Prompt Injection in AI-Assisted Features", "Improper Session Invalidation", "Host Header Injection", "Open Redirect"],
  },
  {
    title: "Mobile-specific classes",
    chips: ["Insecure Local Data Storage", "Cleartext Traffic", "Weak Certificate Pinning", "Root / Jailbreak Detection Bypass", "Insufficient Cryptography", "Exported Component Exposure"],
  },
  {
    title: "Transport, crypto & hardening",
    chips: ["Padding Oracle", "Lucky13", "Deprecated TLS Versions", "Weak Cipher Suites", "CORS Misconfiguration", "Content Security Policy Bypass", "Missing Security Headers", "Clickjacking", "Absent Rate Limiting", "Verbose Error & Stack Trace Disclosure", "Vulnerable & Outdated Components"],
  },
];

export default function Engagements() {
  return (
    <Section id="engagements" label="Engagements" sub="Scope and method only">
      <Reveal>
        <p className="mb-8 max-w-2xl text-lg leading-relaxed md:text-xl">
          Assessment work delivered across web, API, mobile, network, and red team surfaces.{" "}
          <span className="text-accent">Client identities, findings, and evidence are withheld under NDA</span> — what
          follows describes scope and method, nothing more.
        </p>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2">
        {cards.map((c, i) => (
          <Reveal key={c.name} delay={(i % 2) * 0.05}>
            <article className="group h-full rounded-lg border border-line bg-surface p-6 transition-colors hover:border-accent/50">
              <h3 className="text-[0.98rem] font-semibold leading-snug">{c.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{c.note}</p>
              <p className="mt-4 font-mono text-[0.7rem] uppercase tracking-[0.08em] text-faint">{c.tools}</p>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="mt-14 flex flex-col gap-10">
        {stacks.map((s) => (
          <Reveal key={s.title}>
            <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-faint">{s.title}</h3>
            <ul className="flex flex-wrap gap-2.5">
              {s.chips.map((chip) => (
                <li
                  key={chip}
                  className="rounded border border-line bg-surface px-3 py-2 font-mono text-[0.8rem] text-muted transition-colors hover:border-accent/50 hover:text-foreground"
                >
                  {chip}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <p className="mt-8 max-w-2xl font-mono text-sm leading-relaxed text-faint">
          Severities were CVSS-scored per engagement. Ratings, affected assets, and proof-of-concept material stay with
          the client.
        </p>
      </Reveal>
    </Section>
  );
}
