import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/section";

const links = [
  { k: "Email", v: "kasturi.bharadwaj@outlook.com", href: "mailto:kasturi.bharadwaj@outlook.com" },
  { k: "GitHub", v: "github.com/bharadwaj-kasturi", href: "https://github.com/bharadwaj-kasturi" },
  { k: "LinkedIn", v: "linkedin.com/in/bharadwaj-kasturi", href: "https://www.linkedin.com/in/bharadwaj-kasturi-451a031a9/" },
  { k: "Résumé", v: "resume.pdf", href: "./resume.pdf" },
];

export default function Contact() {
  return (
    <section id="contact" className="border-t border-line py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <h2 className="text-4xl font-bold uppercase leading-[0.95] tracking-tight md:text-6xl">
            Found something
            <br />
            <span className="text-accent">worth reporting?</span>
          </h2>
        </Reveal>

        <Reveal>
          <div className="mt-10 flex flex-col border-t border-line">
            {links.map((l) => (
              <a
                key={l.k}
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group flex items-center justify-between gap-4 border-b border-line py-5 transition-all hover:pl-3 hover:text-accent"
              >
                <span className="w-24 shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-faint group-hover:text-accent/70">
                  {l.k}
                </span>
                <span className="flex-1 break-all text-base md:text-lg">{l.v}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
              </a>
            ))}
          </div>
        </Reveal>

        <footer className="mt-12 flex flex-wrap justify-between gap-3 font-mono text-xs text-faint">
          <span>© {new Date().getFullYear()} Bharadwaj Kasturi</span>
          <span>Bengaluru, India</span>
        </footer>
      </div>
    </section>
  );
}
