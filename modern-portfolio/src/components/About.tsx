import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useRef } from 'react';
import { Cpu, Brain, Code2, Zap } from 'lucide-react';
import SectionHeading from './SectionHeading';

const highlights = [
  {
    icon: Brain,
    index: 'A',
    title: 'AI & Machine Learning',
    desc: 'Neural networks, predictive modeling, and data pipelines from research to production.',
  },
  {
    icon: Cpu,
    index: 'B',
    title: 'Agentic Systems',
    desc: 'Autonomous coding agents, multi-agent orchestration, and benchmark optimization.',
  },
  {
    icon: Code2,
    index: 'C',
    title: 'Software Engineering',
    desc: 'Full-stack systems with React, Node.js, Python, and Rust — built for scale.',
  },
  {
    icon: Zap,
    index: 'D',
    title: 'Automation',
    desc: 'Workflow automation, CI/CD pipelines, and cloud infrastructure with AWS & Power Automate.',
  },
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const headingY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const smoothHeadingY = useSpring(headingY, { stiffness: 60, damping: 20 });

  return (
    <section ref={sectionRef} id="about" className="relative py-32 sm:py-44 overflow-hidden">
      {/* Warm side light */}
      <div
        className="absolute top-[10%] right-[-10%] w-[45vw] h-[45vw] max-w-[640px] max-h-[640px] rounded-full pointer-events-none drift-a"
        style={{
          background: 'radial-gradient(circle, rgba(148,180,135,0.035) 0%, transparent 65%)',
          filter: 'blur(50px)',
        }}
      />

      <div className="max-w-6xl mx-auto px-6 relative">
        <div className="grid lg:grid-cols-12 gap-16 lg:gap-20 items-start">
          {/* Left — editorial column */}
          <motion.div style={{ y: smoothHeadingY }} className="lg:col-span-5">
            <SectionHeading index="01" label="About" title="Who" accent="I am" />

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="text-lg text-[color:var(--color-text-dim)] leading-relaxed mt-12"
            >
              I hold a degree in Computer Science from{' '}
              <span className="text-[color:var(--color-text)]">Clemson University</span> with deep
              expertise in artificial intelligence, machine learning, and software engineering.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.45 }}
              className="text-lg text-[color:var(--color-text-muted)] leading-relaxed mt-6"
            >
              My work lives at the boundary between research and shipped product — from training
              neural networks to architecting multi-agent coding systems.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="text-lg text-[color:var(--color-text-muted)] leading-relaxed mt-6"
            >
              I&apos;m drawn to hard problems: autonomous agents, data-driven decision making, and
              systems that make developers more productive.
            </motion.p>
          </motion.div>

          {/* Right — capability ledger */}
          <div className="lg:col-span-7 lg:pt-24">
            <div className="border-t border-[color:var(--color-line)]">
              {highlights.map((item, i) => (
                <LedgerRow key={item.title} item={item} index={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LedgerRow({ item, index }: { item: (typeof highlights)[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay: index * 0.12 }}
      className="group relative border-b border-[color:var(--color-line)] py-7 sm:py-8 grid grid-cols-[auto_1fr] sm:grid-cols-[56px_240px_1fr] gap-x-6 gap-y-2 items-start transition-colors duration-500 hover:bg-[rgba(148,180,135,0.025)]"
    >
      {/* Accent rule that grows on hover */}
      <span className="absolute left-0 top-0 h-px w-0 bg-gradient-to-r from-[color:var(--color-accent)] to-transparent transition-all duration-700 group-hover:w-full" />

      <div className="flex items-center gap-4 sm:gap-0 sm:block">
        <span className="font-mono text-[10px] text-[color:var(--color-text-muted)] group-hover:text-[color:var(--color-accent)] transition-colors">
          /{item.index}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <item.icon className="w-4 h-4 text-[color:var(--color-text-muted)] group-hover:text-[color:var(--color-accent-bright)] transition-colors shrink-0" />
        <h3 className="text-[color:var(--color-text)] font-normal text-base sm:text-lg font-display tracking-wide">
          {item.title}
        </h3>
      </div>

      <p className="col-span-2 sm:col-span-1 text-sm text-[color:var(--color-text-muted)] leading-relaxed group-hover:text-[color:var(--color-text-dim)] transition-colors">
        {item.desc}
      </p>
    </motion.div>
  );
}
