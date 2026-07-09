import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const navLinks = [
  { label: 'About', index: '01', href: '#about' },
  { label: 'Work', index: '02', href: '#projects' },
  { label: 'Capabilities', index: '03', href: '#skills' },
  { label: 'Resume', index: '04', href: '#resume' },
  { label: 'Contact', index: '05', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { threshold: 0, rootMargin: '-45% 0px -50% 0px' }
    );
    navLinks.forEach((link) => {
      const el = document.querySelector(link.href);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'veil-strong py-3 border-b border-[color:var(--color-line-soft)]' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        <a href="#" className="flex items-baseline gap-2.5 group">
          <span className="font-mono text-[10px] text-[color:var(--color-accent)] tracking-[0.2em]">BG/</span>
          <span className="font-display text-lg text-[color:var(--color-text)] tracking-tight group-hover:text-[color:var(--color-accent-bright)] transition-colors">
            Beau Garrett
          </span>
        </a>

        <div className="hidden md:flex items-center gap-0.5">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.slice(1);
            return (
              <a
                key={link.label}
                href={link.href}
                className={`relative px-4 py-2 text-[13px] transition-colors ${
                  isActive ? 'text-[color:var(--color-text)]' : 'text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text)]'
                }`}
              >
                <span className="font-mono text-[9px] align-super mr-1 text-[color:var(--color-accent)] opacity-70">
                  {link.index}
                </span>
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="activeNav"
                    className="absolute left-4 right-4 -bottom-px h-px bg-gradient-to-r from-[color:var(--color-accent)] to-transparent"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </a>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--color-moss)] pulse-dot" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--color-text-muted)]">
            Open to work
          </span>
        </div>

        <button
          className="md:hidden p-2 text-[color:var(--color-text-dim)] hover:text-[color:var(--color-text)] transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden veil-strong border-t border-[color:var(--color-line-soft)] overflow-hidden"
          >
            <div className="px-6 py-6 flex flex-col">
              {navLinks.map((link, i) => {
                const isActive = activeSection === link.href.slice(1);
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`py-4 flex items-baseline gap-4 border-b border-[color:var(--color-line-soft)] last:border-0 ${
                      isActive ? 'text-[color:var(--color-text)]' : 'text-[color:var(--color-text-dim)]'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-[color:var(--color-accent)]">{link.index}</span>
                    <span className="font-display text-2xl">{link.label}</span>
                    {i === navLinks.length - 1 && null}
                  </a>
                );
              })}
              <div className="flex items-center gap-2 pt-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--color-moss)] pulse-dot" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--color-text-muted)]">
                  Open to work
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
