import { motion } from 'motion/react';
import TextReveal from './TextReveal';
import TextScramble from './TextScramble';

interface SectionHeadingProps {
  index: string;
  label: string;
  /** Upright part of the headline */
  title: string;
  /** Italic serif accent, rendered after the title on its own line */
  accent: string;
  align?: 'left' | 'center';
}

export default function SectionHeading({ index, label, title, accent, align = 'left' }: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div className={centered ? 'text-center' : ''}>
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className={`flex items-center gap-4 mb-7 ${centered ? 'justify-center' : ''}`}
      >
        <span className="eyebrow text-[color:var(--color-accent)]">
          <TextScramble text={`${index} — ${label}`} duration={1100} />
        </span>
        {!centered && <span className="hairline w-16" />}
      </motion.div>

      <TextReveal>
        <h2 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] leading-[0.92] text-[color:var(--color-text)]">
          {title}
          <br />
          <em className="text-accent-gradient font-display italic">{accent}</em>
        </h2>
      </TextReveal>
    </div>
  );
}
