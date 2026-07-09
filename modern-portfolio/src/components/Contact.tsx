import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useRef } from 'react';
import { Mail, ArrowUpRight, MessageSquare } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './Icons';
import MagneticButton from './MagneticButton';
import SectionHeading from './SectionHeading';

const contactLinks = [
  {
    icon: Mail,
    label: 'Email',
    value: 'garrett.ai.automation@gmail.com',
    href: 'mailto:garrett.ai.automation@gmail.com',
    description: 'For project inquiries, collaborations, or opportunities.',
  },
  {
    icon: GithubIcon,
    label: 'GitHub',
    value: 'github.com/beaudgarrett',
    href: 'https://github.com/beaudgarrett',
    description: 'Source code for all my projects and experiments.',
  },
  {
    icon: LinkedinIcon,
    label: 'LinkedIn',
    value: 'linkedin.com/in/beau-garrett-42675832b',
    href: 'https://www.linkedin.com/in/beau-garrett-42675832b/',
    description: 'Professional background and connections.',
  },
];

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const headingY = useTransform(scrollYProgress, [0, 1], ['4%', '-4%']);
  const smoothHeadingY = useSpring(headingY, { stiffness: 60, damping: 20 });

  return (
    <section ref={sectionRef} id="contact" className="relative py-32 sm:py-44 overflow-hidden">
      {/* Final dawn — the page ends where the light gathers */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[120vw] h-[70vh]"
          style={{
            background:
              'radial-gradient(ellipse 55% 60% at 50% 100%, rgba(148,180,135,0.06) 0%, rgba(146,167,184,0.02) 50%, transparent 75%)',
          }}
        />
      </div>
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[rgba(236,229,218,0.07)] to-transparent" />

      <div className="max-w-6xl mx-auto px-6 relative">
        <motion.div style={{ y: smoothHeadingY }} className="text-center mb-20">
          <SectionHeading index="05" label="Connect" title="Let's build" accent="something" align="center" />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-[color:var(--color-text-muted)] mt-10 max-w-lg mx-auto text-lg font-light"
          >
            I&apos;m always open to discussing new projects, research collaborations, or
            opportunities in AI and software engineering.
          </motion.p>
        </motion.div>

        {/* Channel ledger */}
        <div className="max-w-3xl mx-auto mb-20 border-t border-[color:var(--color-line)]">
          {contactLinks.map((link, i) => (
            <motion.a
              key={link.label}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="group relative grid grid-cols-[1fr_auto] sm:grid-cols-[140px_1fr_auto] gap-x-6 gap-y-1 items-center py-6 sm:py-7 border-b border-[color:var(--color-line)] transition-colors duration-500 hover:bg-[rgba(148,180,135,0.025)]"
            >
              <span className="absolute left-0 top-0 h-px w-0 bg-gradient-to-r from-[color:var(--color-accent)] to-transparent transition-all duration-700 group-hover:w-full" />

              <div className="flex items-center gap-3">
                <link.icon className="w-4 h-4 text-[color:var(--color-text-muted)] group-hover:text-[color:var(--color-accent-bright)] transition-colors shrink-0" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[color:var(--color-text-dim)]">
                  {link.label}
                </span>
              </div>

              <div className="col-span-2 sm:col-span-1 order-3 sm:order-none pl-7 sm:pl-0">
                <span className="block text-[15px] text-[color:var(--color-text)] font-light break-all sm:break-normal">
                  {link.value}
                </span>
                <span className="block text-xs text-[color:var(--color-text-muted)] mt-0.5">
                  {link.description}
                </span>
              </div>

              <ArrowUpRight className="w-4 h-4 text-[color:var(--color-text-muted)] group-hover:text-[color:var(--color-accent-bright)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </motion.a>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <MagneticButton strength={0.15}>
            <a
              href="mailto:garrett.ai.automation@gmail.com"
              className="inline-flex items-center gap-3 px-10 py-5 bg-[color:var(--color-accent)] hover:bg-[color:var(--color-accent-bright)] text-[#0b1207] font-medium text-sm tracking-wide transition-colors rounded-sm"
            >
              <MessageSquare className="w-4 h-4" />
              Start a Conversation
            </a>
          </MagneticButton>
        </motion.div>
      </div>
    </section>
  );
}
