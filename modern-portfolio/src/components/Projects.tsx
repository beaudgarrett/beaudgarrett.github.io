import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useRef } from 'react';
import { ArrowUpRight, Sparkles, Gamepad2, Dumbbell } from 'lucide-react';
import { GithubIcon } from './Icons';
import TiltCard from './TiltCard';
import SectionHeading from './SectionHeading';
import ParallaxImage from './ParallaxImage';

const frankr = {
  name: 'Frankr',
  category: 'Agentic Coding Harness / AI Execution Framework',
  description:
    'Frankr is an agentic coding harness designed for serious autonomous software execution. It coordinates terminal workflows, task planning, verifier-driven repair loops, hot logs, execution traces, and benchmark-focused coding agents inside a command-center interface. Built to push agent reliability, debugging depth, and end-to-end task completion beyond a normal chatbot or simple coding assistant.',
  image: '/images/frankr.webp',
  capabilities: [
    'Terminal Workflows',
    'Task Planning',
    'Verifier Loops',
    'Repair Passes',
    'Hot Logs',
    'Execution Traces',
    'Benchmark Agents',
    'Approval Gates',
  ],
};

const logLines = [
  { t: '00:01', text: 'plan      · task graph resolved — 4 steps', delay: 0 },
  { t: '00:04', text: 'execute   · tool broker dispatching shell', delay: 1.6 },
  { t: '00:09', text: 'verify    · running verifier suite', delay: 3.2 },
  { t: '00:12', text: 'repair    · patch applied, re-verifying', delay: 4.8 },
  { t: '00:15', text: 'trace     · evidence written to hot log', delay: 6.4 },
  { t: '00:16', text: 'done      · task verified ✓', delay: 8.0 },
];

const projects = [
  {
    id: 'celestiml',
    name: 'CelestiML',
    tagline: 'Neural Celestial Explorer',
    description:
      'Interactive 3D astronomy platform with ML-based orbit prediction and planetary alignment rarity scoring.',
    image: '/images/celestiml.webp',
    icon: Sparkles,
    accent: 'var(--color-steel-bright)',
    glow: 'rgba(146, 167, 184, 0.08)',
    tech: ['TypeScript', 'React', 'Three.js', 'Python'],
    github: 'https://github.com/beaudgarrett/celestiml',
    meta: '3D visualization',
  },
  {
    id: 'echo-runner',
    name: 'Echo Runner',
    tagline: 'Cyberpunk Platformer',
    description:
      'High-energy action platformer with custom physics, particle systems, and tight game-loop architecture.',
    image: '/images/echo_runner.webp',
    icon: Gamepad2,
    accent: 'var(--color-text-dim)',
    glow: 'rgba(236, 229, 218, 0.06)',
    tech: ['Python', 'Pygame', 'Custom Physics'],
    github: 'https://github.com/beaudgarrett/echo_runner',
    meta: 'Custom engine',
  },
  {
    id: 'gain',
    name: 'gAIn',
    tagline: 'ML Hypertrophy Predictor',
    description:
      'Machine learning system that analyzes training variables to predict hypertrophy outcomes and recommend personalized progression strategies.',
    image: '/images/gain.webp',
    icon: Dumbbell,
    accent: 'var(--color-moss)',
    glow: 'rgba(147, 173, 140, 0.08)',
    tech: ['Python', 'scikit-learn', 'Pandas'],
    github: 'https://github.com/beaudgarrett/gAIn',
    meta: 'Predictive modeling',
  },
];

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const headingY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);
  const smoothHeadingY = useSpring(headingY, { stiffness: 100, damping: 30 });

  return (
    <section ref={sectionRef} id="projects" className="relative py-32 sm:py-44 overflow-hidden">
      {/* Cool ambient mass behind the flagship */}
      <div
        className="absolute top-[16%] left-[-12%] w-[50vw] h-[50vw] max-w-[760px] max-h-[760px] rounded-full pointer-events-none drift-b"
        style={{
          background: 'radial-gradient(circle, rgba(146,167,184,0.035) 0%, transparent 62%)',
          filter: 'blur(60px)',
        }}
      />

      <div className="max-w-6xl mx-auto px-6 relative">
        <motion.div style={{ y: smoothHeadingY }} className="mb-20 flex flex-wrap items-end justify-between gap-8">
          <SectionHeading index="02" label="Work" title="Featured" accent="Projects" />
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[color:var(--color-text-muted)] max-w-[220px] leading-relaxed pb-3 hidden sm:block">
            Flagship first.
            <br />
            Everything else follows.
          </p>
        </motion.div>

        {/* ————— FRANKR — flagship ————— */}
        <motion.div
          initial={{ opacity: 0, y: 48 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
          className="mb-8"
        >
          <TiltCard glowColor="rgba(148, 180, 135, 0.07)" maxTilt={1.6} className="rounded-sm">
            <article className="ticks panel rounded-sm overflow-hidden relative">
              <span className="tick tick-tl" /><span className="tick tick-tr" />
              <span className="tick tick-bl" /><span className="tick tick-br" />

              {/* Status bar */}
              <div className="flex items-center justify-between px-5 sm:px-8 py-3.5 border-b border-[color:var(--color-line-soft)]">
                <div className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--color-accent)] pulse-dot-accent" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[color:var(--color-accent-bright)]">
                    Flagship Project
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[color:var(--color-text-muted)]">
                  Coming Soon
                </span>
              </div>

              <div className="grid lg:grid-cols-2">
                {/* Copy column */}
                <div className="p-6 sm:p-10 lg:p-12 flex flex-col order-2 lg:order-1">
                  <h3 className="font-display text-6xl sm:text-7xl leading-none text-[color:var(--color-text)] mb-4">
                    Frankr
                  </h3>
                  <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[color:var(--color-accent)] mb-8">
                    {frankr.category}
                  </p>

                  <p className="text-[15px] sm:text-base text-[color:var(--color-text-dim)] leading-relaxed mb-10">
                    {frankr.description}
                  </p>

                  <div className="flex flex-wrap gap-x-5 gap-y-2.5 mb-10">
                    {frankr.capabilities.map((cap) => (
                      <span key={cap} className="flex items-center gap-2">
                        <span className="w-[3px] h-[3px] bg-[color:var(--color-accent)] rotate-45" />
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-text-muted)]">
                          {cap}
                        </span>
                      </span>
                    ))}
                  </div>

                  {/* Hot-log readout */}
                  <div className="mt-auto border border-[color:var(--color-line-soft)] bg-[rgba(4,5,4,0.55)] rounded-sm px-4 py-3.5 font-mono text-[10.5px] leading-[1.9] overflow-hidden">
                    <div className="flex items-center justify-between mb-2 text-[color:var(--color-text-muted)]">
                      <span className="uppercase tracking-[0.2em] text-[9px]">hot log</span>
                      <span className="flex gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[rgba(148,180,135,0.5)]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[rgba(236,229,218,0.15)]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[rgba(236,229,218,0.15)]" />
                      </span>
                    </div>
                    {logLines.map((line) => (
                      <div
                        key={line.t}
                        className="log-line flex gap-3 whitespace-nowrap"
                        style={{ animationDelay: `${line.delay}s` }}
                      >
                        <span className="text-[color:var(--color-accent)] opacity-70">{line.t}</span>
                        <span className="text-[color:var(--color-text-muted)]">{line.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Visual column */}
                <div className="relative order-1 lg:order-2 min-h-[240px] sm:min-h-[320px] lg:min-h-0 border-b lg:border-b-0 lg:border-l border-[color:var(--color-line-soft)]">
                  <ParallaxImage
                    src={frankr.image}
                    alt="Frankr — agentic coding harness command-center interface"
                    className="absolute inset-0"
                    speed={0.35}
                  />
                  {/* Cinematic grade — keep the interface legible, just seat it in the panel */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(6,7,6,0.35)] via-transparent to-transparent pointer-events-none" />
                  <div className="absolute inset-0 lg:bg-gradient-to-r lg:from-[rgba(6,7,6,0.28)] lg:via-transparent lg:to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 right-5 font-mono text-[9px] uppercase tracking-[0.24em] text-[rgba(236,229,218,0.55)]">
                    frankr — command center
                  </div>
                </div>
              </div>
            </article>
          </TiltCard>
        </motion.div>

        {/* ————— Secondary projects ————— */}
        <div className="grid md:grid-cols-3 gap-5">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, delay: 0.12 * i }}
            >
              <TiltCard glowColor={project.glow} maxTilt={2.6} className="h-full rounded-sm">
                <article className="panel rounded-sm overflow-hidden h-full flex flex-col group">
                  <div className="relative h-44 overflow-hidden border-b border-[color:var(--color-line-soft)]">
                    <ParallaxImage src={project.image} alt={project.name} className="w-full h-full" speed={0.25} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[rgba(9,10,8,0.6)] via-[rgba(9,10,8,0.08)] to-transparent" />
                    <div className="absolute bottom-3 left-4 flex items-center gap-2">
                      <project.icon className="w-3.5 h-3.5" style={{ color: project.accent }} />
                      <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[rgba(236,229,218,0.75)]">
                        {project.tagline}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-baseline justify-between gap-3 mb-3">
                      <h3 className="font-display text-2xl text-[color:var(--color-text)]">{project.name}</h3>
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[color:var(--color-text-muted)] whitespace-nowrap">
                        {project.meta}
                      </span>
                    </div>

                    <p className="text-sm text-[color:var(--color-text-muted)] leading-relaxed mb-5 flex-1">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-6">
                      {project.tech.map((t) => (
                        <span key={t} className="font-mono text-[10px] text-[color:var(--color-text-muted)] tracking-wide">
                          {t}
                        </span>
                      ))}
                    </div>

                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[13px] text-[color:var(--color-text-dim)] hover:text-[color:var(--color-accent-bright)] transition-colors mt-auto group/link"
                    >
                      <GithubIcon className="w-4 h-4" />
                      <span className="border-b border-[color:var(--color-line)] group-hover/link:border-[rgba(148,180,135,0.5)] transition-colors pb-0.5">
                        Source
                      </span>
                      <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all" />
                    </a>
                  </div>
                </article>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
