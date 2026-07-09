import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useRef } from 'react';
import SectionHeading from './SectionHeading';

const domains = [
  {
    id: 'ml',
    title: 'AI / Machine Learning',
    items: ['Machine Learning', 'Neural Networks', 'TensorFlow', 'scikit-learn', 'Predictive Modeling'],
  },
  {
    id: 'data',
    title: 'Data Engineering',
    items: ['Data Pipelines', 'SQL', 'SQLite', 'Pandas'],
  },
  {
    id: 'agents',
    title: 'Agentic Systems',
    items: ['Autonomous Coding Agents', 'Multi-Agent Orchestration', 'Agentic System Design', 'Benchmark Optimization'],
  },
  {
    id: 'product',
    title: 'Front-End / Product',
    items: ['React', 'TypeScript', 'JavaScript', 'Node.js', 'Express', 'REST APIs', 'Tailwind CSS'],
  },
  {
    id: 'cloud',
    title: 'Cloud / Tools',
    items: ['AWS', 'Docker', 'Git / GitHub'],
  },
  {
    id: 'automation',
    title: 'Automation',
    items: ['Workflow Automation', 'CI/CD Pipelines', 'Power Automate'],
  },
];

const languages = ['Python', 'Rust', 'TypeScript', 'JavaScript', 'Java', 'C / C++', 'SQL'];

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const headingY = useTransform(scrollYProgress, [0, 1], ['0%', '-8%']);
  const smoothHeadingY = useSpring(headingY, { stiffness: 60, damping: 20 });

  return (
    <section ref={sectionRef} id="skills" className="relative py-32 sm:py-44 overflow-hidden">
      <div
        className="absolute top-[20%] right-[-8%] w-[42vw] h-[42vw] max-w-[600px] max-h-[600px] rounded-full pointer-events-none drift-a"
        style={{
          background: 'radial-gradient(circle, rgba(147,173,140,0.03) 0%, transparent 62%)',
          filter: 'blur(55px)',
        }}
      />

      <div className="max-w-6xl mx-auto px-6 relative">
        <motion.div style={{ y: smoothHeadingY }} className="mb-20">
          <SectionHeading index="03" label="Capabilities" title="Capability" accent="Map" />
        </motion.div>

        {/* Schematic grid — one bordered system, not floating tags */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9 }}
          className="ticks relative"
        >
          <span className="tick tick-tl" /><span className="tick tick-tr" />
          <span className="tick tick-bl" /><span className="tick tick-br" />

          <div className="panel rounded-sm overflow-hidden">
            {/* Map header */}
            <div className="flex items-center justify-between px-5 sm:px-8 py-3.5 border-b border-[color:var(--color-line-soft)]">
              <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[color:var(--color-text-muted)]">
                System Map — Technical Stack
              </span>
              <span className="font-mono text-[10px] text-[color:var(--color-accent)] hidden sm:block">
                {domains.length} domains
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[color:var(--color-line-soft)]">
              {domains.map((domain, i) => (
                <DomainCell key={domain.id} domain={domain} index={i} />
              ))}
            </div>

            {/* Language strip */}
            <div className="border-t border-[color:var(--color-line-soft)] px-5 sm:px-8 py-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.28em] text-[color:var(--color-accent)]">
                Languages
              </span>
              {languages.map((lang) => (
                <span
                  key={lang}
                  className="font-mono text-[11px] text-[color:var(--color-text-dim)] tracking-wide"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function DomainCell({ domain, index }: { domain: (typeof domains)[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.08 }}
      className="group relative p-6 sm:p-8 bg-[#0d0e0b] transition-colors duration-500 hover:bg-[#11140e]"
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[color:var(--color-text-dim)] group-hover:text-[color:var(--color-accent-bright)] transition-colors">
          {domain.title}
        </h3>
        <span aria-hidden="true" className="font-mono text-[9px] text-[color:var(--color-text-muted)] opacity-70">
          0{index + 1}
        </span>
      </div>
      <ul className="space-y-2">
        {domain.items.map((item) => (
          <li key={item} className="flex items-center gap-2.5">
            <span className="w-[3px] h-[3px] bg-[color:var(--color-text-muted)] rotate-45 group-hover:bg-[color:var(--color-accent)] transition-colors shrink-0" />
            <span className="text-[13px] text-[color:var(--color-text-muted)] group-hover:text-[color:var(--color-text-dim)] transition-colors font-light">
              {item}
            </span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
