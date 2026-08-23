import { useState } from "react";
import { motion } from "motion/react";

const stats = [
  { value: 1, suffix: "+", label: "Years in offensive security" },
  { value: 3, suffix: "", label: "Industry certifications" },
  { value: 7, suffix: "", label: "Assessment surfaces" },
  { value: 12, suffix: "", label: "Vulnerability classes documented" },
];

function Stat({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const [n, setN] = useState(0);

  const run = () => {
    let start: number | null = null;
    const dur = 1100;
    const step = (t: number) => {
      if (start === null) start = t;
      const p = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      if (p < 1) {
        setN(Math.floor(eased * value));
        requestAnimationFrame(step);
      } else {
        setN(value);
      }
    };
    requestAnimationFrame(step);
  };

  return (
    <motion.div
      onViewportEnter={run}
      viewport={{ once: true, amount: 0.6 }}
      className="border-line px-6 py-8 md:py-10 [&:not(:last-child)]:border-b md:[&:not(:last-child)]:border-b-0 md:[&:not(:last-child)]:border-r"
    >
      <div className="flex items-baseline text-4xl font-bold tracking-tight md:text-5xl tabular-nums">
        {n}
        {suffix && <sup className="ml-0.5 text-[0.5em] text-accent">{suffix}</sup>}
      </div>
      <div className="mt-3 font-mono text-xs uppercase tracking-[0.07em] text-faint">{label}</div>
    </motion.div>
  );
}

export default function Metrics() {
  return (
    <section aria-label="At a glance" className="bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-2 md:grid-cols-4">
        {stats.map((s) => (
          <Stat key={s.label} {...s} />
        ))}
      </div>
    </section>
  );
}
