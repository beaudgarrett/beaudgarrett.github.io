import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useRef } from 'react';
import { Mail, FileText, ArrowDown } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './Icons';
import MagneticButton from './MagneticButton';
import Marquee from './Marquee';

const roles = ['AI Engineering', 'Agentic Systems', 'Data Engineering', 'Software'];

const tickerTerms = [
  'autonomous execution',
  'verifier loops',
  'repair passes',
  'hot logs',
  'execution traces',
  'terminal workflows',
  'benchmark runs',
  'neural networks',
  'data pipelines',
  'multi-agent orchestration',
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const smoothTextY = useSpring(heroTextY, { stiffness: 80, damping: 25 });

  return (
    <section ref={sectionRef} className="relative min-h-screen flex flex-col overflow-hidden">
      {/* Horizon light — a thin dawn line low in the hero (desktop only; it collides with the stacked portrait) */}
      <div className="absolute bottom-[88px] left-0 right-0 pointer-events-none hidden lg:block" aria-hidden="true">
        <div className="h-px bg-gradient-to-r from-transparent via-[rgba(148,180,135,0.35)] to-transparent" />
        <div className="h-24 bg-gradient-to-b from-[rgba(148,180,135,0.03)] to-transparent" />
      </div>

      <div className="flex-1 flex items-center">
        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-20 w-full"
        >
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left — typography (drifts gently on scroll; the portrait stays pinned) */}
            <motion.div style={{ y: smoothTextY }} className="lg:col-span-8 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.15 }}
                className="flex items-center gap-3 justify-center lg:justify-start mb-10"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--color-moss)] pulse-dot" />
                <span className="eyebrow !text-[color:var(--color-text-dim)]">
                  Computer Science &amp; AI · Clemson University
                </span>
              </motion.div>

              <h1 className="mb-10">
                <span className="block overflow-hidden">
                  <motion.span
                    initial={{ y: '105%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1, delay: 0.3, ease: [0.23, 1, 0.32, 1] }}
                    className="block font-display text-[17vw] sm:text-8xl lg:text-9xl xl:text-[9rem] leading-[0.9] tracking-[-0.02em] text-[color:var(--color-text)]"
                  >
                    Beau
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    initial={{ y: '105%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1, delay: 0.45, ease: [0.23, 1, 0.32, 1] }}
                    className="block font-display italic text-[17vw] sm:text-8xl lg:text-9xl xl:text-[9rem] leading-[0.9] tracking-[-0.02em] text-accent-sheen pr-3"
                  >
                    Garrett
                  </motion.span>
                </span>
              </h1>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.85, duration: 0.7 }}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-8 justify-center lg:justify-start"
              >
                {roles.map((role, i) => (
                  <span key={role} className="flex items-center gap-3">
                    <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[color:var(--color-text-dim)]">
                      {role}
                    </span>
                    {i < roles.length - 1 && (
                      <span className="text-[color:var(--color-accent)] text-[10px]">·</span>
                    )}
                  </span>
                ))}
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.95, duration: 0.8 }}
                className="text-lg sm:text-xl text-[color:var(--color-text-muted)] max-w-xl mx-auto lg:mx-0 mb-12 leading-relaxed font-light"
              >
                Building intelligent systems at the intersection of{' '}
                <span className="text-[color:var(--color-text)]">AI</span>,{' '}
                <span className="text-[color:var(--color-text)]">software engineering</span>, and{' '}
                <span className="text-[color:var(--color-text)]">automation</span>.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1, duration: 0.8 }}
                className="flex flex-wrap gap-4 justify-center lg:justify-start mb-12"
              >
                <MagneticButton strength={0.2}>
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2.5 px-8 py-4 bg-[color:var(--color-accent)] hover:bg-[color:var(--color-accent-bright)] text-[#0b1207] font-medium text-sm tracking-wide transition-colors rounded-sm"
                  >
                    View Work
                    <ArrowDown className="w-3.5 h-3.5" />
                  </a>
                </MagneticButton>

                <MagneticButton strength={0.2}>
                  <a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-8 py-4 border border-[color:var(--color-line)] hover:border-[rgba(148,180,135,0.4)] text-[color:var(--color-text)] font-medium text-sm tracking-wide transition-colors rounded-sm"
                  >
                    <FileText className="w-4 h-4 text-[color:var(--color-text-dim)]" />
                    Resume
                  </a>
                </MagneticButton>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.3, duration: 0.8 }}
                className="flex gap-3 justify-center lg:justify-start"
              >
                {[
                  { icon: GithubIcon, href: 'https://github.com/beaudgarrett', label: 'GitHub' },
                  { icon: LinkedinIcon, href: 'https://www.linkedin.com/in/beau-garrett-42675832b/', label: 'LinkedIn' },
                  { icon: Mail, href: 'mailto:garrett.ai.automation@gmail.com', label: 'Email' },
                ].map((link) => (
                  <MagneticButton key={link.label} strength={0.4}>
                    <a
                      href={link.href}
                      target={link.href.startsWith('http') ? '_blank' : undefined}
                      rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="w-11 h-11 rounded-sm border border-[color:var(--color-line-soft)] flex items-center justify-center text-[color:var(--color-text-muted)] hover:text-[color:var(--color-accent-bright)] hover:border-[rgba(148,180,135,0.35)] transition-colors"
                      aria-label={link.label}
                    >
                      <link.icon className="w-4 h-4" />
                    </a>
                  </MagneticButton>
                ))}
              </motion.div>
            </motion.div>

            {/* Right — portrait, framed like an artifact */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.5, ease: [0.23, 1, 0.32, 1] }}
              className="lg:col-span-4 flex justify-center lg:justify-end"
            >
              <div className="relative">
                <div
                  className="absolute -inset-8 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(ellipse 60% 55% at 50% 45%, rgba(148,180,135,0.09) 0%, transparent 70%)',
                    filter: 'blur(24px)',
                  }}
                />
                <div className="ticks relative w-60 sm:w-64 lg:w-72">
                  <span className="tick tick-tl" /><span className="tick tick-tr" />
                  <span className="tick tick-bl" /><span className="tick tick-br" />
                  <div className="relative overflow-hidden border border-[color:var(--color-line)]">
                    <img
                      src="/images/headshot.webp"
                      alt="Beau Garrett"
                      width={720}
                      height={864}
                      decoding="async"
                      className="w-full aspect-[5/6] object-cover"
                      style={{ filter: 'saturate(0.92) contrast(1.03)' }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[rgba(6,7,6,0.55)] via-transparent to-transparent" />
                    <div className="absolute inset-0 bg-[rgba(148,180,135,0.05)] mix-blend-overlay" />
                  </div>
                  <div className="flex items-center justify-between gap-3 border border-t-0 border-[color:var(--color-line)] bg-[color:var(--color-bg)] px-3.5 py-2.5">
                    <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[color:var(--color-text-muted)] whitespace-nowrap">
                      B.S. Computer Science &amp; AI
                    </span>
                    <span className="font-mono text-[9px] text-[color:var(--color-accent)] hidden lg:block">BG–01</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Bottom strip — system ticker */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.7, duration: 1 }}
        className="relative z-10 h-[88px] flex items-center"
      >
        <div className="w-full" aria-hidden="true">
          <Marquee speed={55}>
            {tickerTerms.map((term, i) => (
              <span key={`${term}-${i}`} className="inline-flex items-center mx-6 gap-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[color:var(--color-text-muted)] opacity-60 whitespace-nowrap">
                  {term}
                </span>
                <span className="text-[color:var(--color-accent)] opacity-40 text-[8px]">◆</span>
              </span>
            ))}
          </Marquee>
        </div>
        <a
          href="#about"
          aria-label="Scroll to about"
          className="absolute right-6 bottom-6 hidden lg:flex flex-col items-center gap-2 text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text-dim)] transition-colors"
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.3em]">Scroll</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
        </a>
      </motion.div>
    </section>
  );
}
