export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative py-12 border-t border-[color:var(--color-line-soft)]">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-[10px] text-[color:var(--color-accent)] tracking-[0.2em]">BG/</span>
          <div>
            <span className="font-display text-base text-[color:var(--color-text)] block leading-tight">
              Beau Garrett
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[color:var(--color-text-muted)]">
              AI &amp; Software Engineering
            </span>
          </div>
        </div>

        <p className="font-mono text-[10px] text-[color:var(--color-text-muted)] tracking-wide">
          © {year} Beau Garrett. All rights reserved.
        </p>

        <div className="flex items-center gap-6">
          <a
            href="https://github.com/beaudgarrett"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-text-muted)] hover:text-[color:var(--color-accent-bright)] transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/beau-garrett-42675832b/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-text-muted)] hover:text-[color:var(--color-accent-bright)] transition-colors"
          >
            LinkedIn
          </a>
          <a
            href="mailto:garrett.ai.automation@gmail.com"
            className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-text-muted)] hover:text-[color:var(--color-accent-bright)] transition-colors"
          >
            Email
          </a>
        </div>
      </div>
    </footer>
  );
}
