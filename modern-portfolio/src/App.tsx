import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Resume from './components/Resume';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Atmosphere from './components/Atmosphere';
import CursorGlow from './components/CursorGlow';
import ScrollProgress from './components/ScrollProgress';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen text-[color:var(--color-text)] antialiased">
        <Atmosphere />
        <CursorGlow />
        <ScrollProgress />
        <Navbar />
        <main className="relative z-10">
          <Hero />
          <About />
          <Projects />
          <Skills />
          <Resume />
          <Contact />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
