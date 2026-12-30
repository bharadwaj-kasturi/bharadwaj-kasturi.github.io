export const site = {
  url: "https://bharadwaj-kasturi.github.io",
  name: "Bharadwaj Kasturi",
  role: "Penetration tester.",
  tagline: "Breaking systems to make them safer.",
  bio: "I test web, API, mobile, network and cloud systems from Bengaluru, India. I also work on red team engagements and hunt bug bounties.",
  description:
    "Bharadwaj Kasturi is a security engineer in Bengaluru, India. Penetration testing for web, API, mobile, network and cloud, with step-by-step write-ups.",
  email: "kasturi.bharadwaj@outlook.com",
  github: "https://github.com/bharadwaj-kasturi",
  linkedin: "https://www.linkedin.com/in/bharadwaj-kasturi-451a031a9/",
  medium: "https://bharadwajkasturi.medium.com/",
  resume: "/resume.pdf",
};

export const surfaces = [
  { short: "Web apps", name: "Web application assessments", note: "Manual and automated testing of enterprise web platforms across multiple authenticated roles, covering OWASP Top 10 categories and business-logic abuse.", tools: "Burp Suite, manual" },
  { short: "APIs", name: "API security testing", note: "Endpoint enumeration and abuse testing against documented and undocumented API surfaces, including authorization and rate-control checks.", tools: "Postman, Burp Suite" },
  { short: "Android", name: "Android application testing", note: "Static and dynamic analysis of release builds: decompilation, local storage and traffic inspection, runtime instrumentation.", tools: "apktool, Frida, Burp Suite" },
  { short: "iOS", name: "iOS application testing", note: "IPA analysis and runtime testing of production builds, covering transport security and local data handling.", tools: "Frida, Burp Suite" },
  { short: "Internal networks", name: "Internal network penetration testing", note: "Multi-phase internal assessment run in batches, with automated discovery feeding manual verification and scoped re-testing.", tools: "AutoRecon, Nessus, Nmap" },
  { short: "Red teaming", name: "Red team engagements", note: "Adversary-simulation exercises against production environments, chaining exposures into demonstrable attack paths.", tools: "Cobalt Strike, custom tooling" },
  { short: "Source code", name: "Source code review", note: "Static review of application source to trace vulnerable patterns back to the responsible code path.", tools: "SAST, manual review" },
  { short: "Retests", name: "Remediation revalidation", note: "Structured re-testing of previously reported issues to confirm fixes hold and that no regressions were introduced.", tools: "Manual verification" },
];

export const classes = [
  {
    title: "High impact",
    items: ["Broken Access Control", "IDOR", "Privilege Escalation", "Server-Side Request Forgery", "Local File Inclusion via SSRF", "Stored & Blind XSS", "XSS via Prototype Pollution", "Race Conditions", "Arbitrary File Write", "Unrestricted File Upload", "Hardcoded Secrets in Client-Side Code", "Insecure Design / Business Logic Abuse", "Prompt Injection in AI-Assisted Features", "Improper Session Invalidation", "Host Header Injection", "Open Redirect"],
  },
  {
    title: "Mobile",
    items: ["Insecure Local Data Storage", "Cleartext Traffic", "Weak Certificate Pinning", "Root / Jailbreak Detection Bypass", "Insufficient Cryptography", "Exported Component Exposure"],
  },
  {
    title: "Transport and hardening",
    items: ["Padding Oracle", "Lucky13", "Deprecated TLS Versions", "Weak Cipher Suites", "CORS Misconfiguration", "Content Security Policy Bypass", "Missing Security Headers", "Clickjacking", "Absent Rate Limiting", "Verbose Error & Stack Trace Disclosure", "Vulnerable & Outdated Components"],
  },
];

export const roles = [
  {
    title: "Cyber Security Analyst",
    org: "WATI",
    when: "12/2025 to present",
    where: "Bengaluru",
  },
  {
    title: "Cyber Security Intern",
    org: "CyberSapiens",
    when: "12/2023 to 05/2024",
    where: "Remote",
  },
];

export const education = [
  { degree: "PG in Cyber Security and Digital Forensics", inst: "Rashtriya Raksha University, Gujarat", score: "9.0 CGPA", year: "2025" },
  { degree: "Bachelor of Forensic Science", inst: "Parul University, Gujarat", score: "7.17 CGPA", year: "2024" },
];

export const certs = [
  { code: "eWPTX", name: "Web Application Penetration Tester eXtreme", issuer: "INE", href: "https://certs.ine.com/a2087fe7-2f02-4b5a-918e-c781537a6310#acc.HGvJgZ3k" },
  { code: "CRTA", name: "Certified Red Team Analyst", issuer: "CyberWarFare Labs", href: "https://labs.cyberwarfare.live/credential/achievement/691f0fee4ae6483961663aa9" },
  { code: "eJPT", name: "eLearnSecurity Junior Penetration Tester", issuer: "INE", href: "https://certs.ine.com/cdabe7f7-bb72-48ba-a385-bf2210c1a12f#acc.YUr3jhCd" },
];

export const wins = [
  { title: "1st place, Capture The Flag" },
  { title: "Hall of Fame recognitions" },
];
