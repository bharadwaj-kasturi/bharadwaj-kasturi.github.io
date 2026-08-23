import { Section, Reveal } from "@/components/ui/section";

export default function About() {
  return (
    <Section id="about" label="About" sub={"Security engineer\nBengaluru, India"}>
      <Reveal>
        <p className="max-w-2xl text-lg leading-relaxed text-foreground md:text-xl">
          Security engineer with <span className="text-accent">1+ years</span> of experience in web
          application penetration testing, red teaming, mobile (iOS/Android) security testing, and cloud
          security auditing, with active bug bounty hunting experience — dedicated to uncovering critical
          vulnerabilities and enhancing overall security posture.
        </p>
      </Reveal>
    </Section>
  );
}
