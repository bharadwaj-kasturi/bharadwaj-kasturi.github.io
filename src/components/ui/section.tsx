import React from "react";
import { motion } from "motion/react";

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.6, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Section({
  id,
  label,
  sub,
  wide = false,
  children,
}: {
  id: string;
  label: string;
  sub?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-t border-line py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        {wide ? (
          <>
            <Reveal className="mb-10 max-w-2xl">
              <div className="mb-4 h-0.5 w-7 bg-accent" />
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-foreground">{label}</h2>
              {sub && <p className="mt-3 font-mono text-xs leading-relaxed text-faint whitespace-pre-line">{sub}</p>}
            </Reveal>
            {children}
          </>
        ) : (
          <div className="grid gap-10 md:grid-cols-[210px_1fr] md:gap-16">
            <div className="self-start md:sticky md:top-24">
              <Reveal>
                <div className="mb-4 h-0.5 w-7 bg-accent" />
                <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-foreground">{label}</h2>
                {sub && <p className="mt-3 font-mono text-xs leading-relaxed text-faint whitespace-pre-line">{sub}</p>}
              </Reveal>
            </div>
            <div>{children}</div>
          </div>
        )}
      </div>
    </section>
  );
}
