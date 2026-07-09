import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useRef } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import MagneticButton from './MagneticButton';
import SectionHeading from './SectionHeading';

export default function Resume() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const cardY = useTransform(scrollYProgress, [0, 1], ['8%', '-8%']);
  const headingY = useTransform(scrollYProgress, [0, 1], ['0%', '-6%']);

  const smoothCardY = useSpring(cardY, { stiffness: 60, damping: 20 });
  const smoothHeadingY = useSpring(headingY, { stiffness: 60, damping: 20 });

  return (
    <section ref={sectionRef} id="resume" className="relative py-32 sm:py-44 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-12 gap-16 items-center">
          {/* Left — text */}
          <motion.div style={{ y: smoothHeadingY }} className="lg:col-span-5">
            <SectionHeading index="04" label="Credentials" title="My" accent="Resume" />

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="text-lg text-[color:var(--color-text-dim)] leading-relaxed mt-12"
            >
              Computer Science &amp; AI professional with experience in machine learning research,
              full-stack development, automation engineering, and agentic system design.
            </motion.p>
          </motion.div>

          {/* Right — dossier panel */}
          <motion.div
            style={{ y: smoothCardY }}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-7"
          >
            <div className="ticks relative">
              <span className="tick tick-tl" /><span className="tick tick-tr" />
              <span className="tick tick-bl" /><span className="tick tick-br" />

              <div className="panel rounded-sm relative overflow-hidden">
                {/* Dawn light inside the panel */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(148,180,135,0.05) 0%, transparent 60%)',
                  }}
                />

                <div className="flex items-center justify-between px-5 sm:px-8 py-3.5 border-b border-[color:var(--color-line-soft)]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[color:var(--color-text-muted)]">
                    Dossier — BG/04
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[color:var(--color-accent)]">
                    PDF
                  </span>
                </div>

                <div className="p-10 sm:p-14 text-center relative">
                  <h3 className="font-display text-4xl sm:text-5xl text-[color:var(--color-text)] mb-3">
                    Beau Garrett
                  </h3>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[color:var(--color-text-muted)] mb-12">
                    Clemson University · B.S. Computer Science &amp; AI
                  </p>

                  <div className="flex flex-wrap gap-4 justify-center">
                    <MagneticButton strength={0.2}>
                      <a
                        href="/resume.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2.5 px-8 py-4 bg-[color:var(--color-accent)] hover:bg-[color:var(--color-accent-bright)] text-[#0b1207] font-medium text-sm tracking-wide transition-colors rounded-sm"
                      >
                        <ExternalLink className="w-4 h-4" />
                        View Resume
                      </a>
                    </MagneticButton>

                    <MagneticButton strength={0.2}>
                      <a
                        href="/resume.pdf"
                        download
                        className="inline-flex items-center gap-2.5 px-8 py-4 border border-[color:var(--color-line)] hover:border-[rgba(148,180,135,0.4)] text-[color:var(--color-text)] font-medium text-sm tracking-wide transition-colors rounded-sm"
                      >
                        <Download className="w-4 h-4 text-[color:var(--color-text-dim)]" />
                        Download PDF
                      </a>
                    </MagneticButton>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
