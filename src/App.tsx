import { useCallback, useEffect, useRef, useState } from 'react';
import { CalculatorSection } from './components/CalculatorSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Preloader } from './components/Preloader';
import { ProcessSection } from './components/ProcessSection';
import { ProjectViewerModal } from './components/ProjectViewerModal';
import { ServicesSection } from './components/ServicesSection';
import { Ticker } from './components/Ticker';
import { WorkSection } from './components/WorkSection';
import type { StudioProject } from './data/projects';
import type { PackageTierIndex, ServiceId } from './data/services';
import type { ServiceSelectionMap } from './lib/pricing';
import { ensureGsapRegistered, gsap, ScrollTrigger } from './motion/gsapConfig';
import { shouldPlayIntro } from './motion/introSession';
import { useLenisScrollTrigger } from './motion/useLenisScrollTrigger';
import { usePrefersReducedMotion } from './motion/useMotionPreferences';

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [introReady, setIntroReady] = useState<boolean>(() => !shouldPlayIntro(reducedMotion));
  const [selection, setSelection] = useState<ServiceSelectionMap>({});
  const [activeProject, setActiveProject] = useState<StudioProject | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const lastProjectTriggerRef = useRef<HTMLButtonElement | null>(null);
  const pendingCalculatorServiceRef = useRef<ServiceId | null>(null);

  const { scrollToTarget } = useLenisScrollTrigger({
    reducedMotion,
    modalOpen: activeProject !== null,
  });

  // Guarantee introReady flips true if reducedMotion turns on dynamically
  useEffect(() => {
    if (reducedMotion && !introReady) {
      setIntroReady(true);
    }
  }, [reducedMotion, introReady]);

  // Scroll progress indicator
  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;

    if (reducedMotion) {
      const updateStatic = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        bar.style.transform = `scaleX(${p})`;
      };
      updateStatic();
      window.addEventListener('scroll', updateStatic, { passive: true });
      return () => window.removeEventListener('scroll', updateStatic);
    }

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        },
      );
    });

    return () => ctx.revert();
  }, [reducedMotion]);

  // Refresh ScrollTrigger measurements when intro finishes or selection changes calculator height
  useEffect(() => {
    if (reducedMotion) return;
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [introReady, selection, reducedMotion]);

  const handleIntroComplete = useCallback(() => {
    setIntroReady(true);
  }, []);

  const handleToggleService = useCallback((serviceId: ServiceId) => {
    setSelection((prev) => {
      const next = { ...prev };
      if (next[serviceId] !== undefined) {
        delete next[serviceId];
      } else {
        next[serviceId] = 0;
      }
      return next;
    });
  }, []);

  const handleChangeTier = useCallback((serviceId: ServiceId, tier: PackageTierIndex) => {
    setSelection((prev) => ({
      ...prev,
      [serviceId]: tier,
    }));
  }, []);

  const handleNavigateToCalculator = useCallback(
    (serviceId: ServiceId) => {
      setSelection((prev) => ({
        ...prev,
        [serviceId]: prev[serviceId] ?? 0,
      }));
      lastProjectTriggerRef.current = null;
      pendingCalculatorServiceRef.current = serviceId;
      setActiveProject(null);
    },
    [],
  );

  // Execute calculator scroll + focus deterministically after modal closes and Lenis resumes
  useEffect(() => {
    if (activeProject !== null) return;
    const serviceId = pendingCalculatorServiceRef.current;
    if (!serviceId) return;

    pendingCalculatorServiceRef.current = null;
    const rafId = requestAnimationFrame(() => {
      scrollToTarget('#builder');
      const choiceBtn = document.querySelector<HTMLButtonElement>(
        `#choices [data-choice="${serviceId}"]`,
      );
      if (choiceBtn) {
        choiceBtn.focus({ preventScroll: true });
      } else {
        document.getElementById('builderHeading')?.focus({ preventScroll: true });
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [activeProject, selection, scrollToTarget]);

  const handleOpenProject = useCallback(
    (project: StudioProject, triggerEl: HTMLButtonElement) => {
      lastProjectTriggerRef.current = triggerEl;
      setActiveProject(project);
    },
    [],
  );

  const handleCloseProject = useCallback(() => {
    const triggerToRestore = lastProjectTriggerRef.current;
    lastProjectTriggerRef.current = null;
    setActiveProject(null);
    if (triggerToRestore) {
      requestAnimationFrame(() => {
        triggerToRestore.focus({ preventScroll: true });
      });
    }
  }, []);

  const preloaderBlocking = !introReady && !reducedMotion;

  return (
    <>
      <a href="#top" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <div ref={progressRef} className="progress" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <Preloader reducedMotion={reducedMotion} onComplete={handleIntroComplete} />

      <div className="app-shell" inert={preloaderBlocking ? true : undefined}>
        <Header onNavigate={scrollToTarget} />

        <main id="top" tabIndex={-1}>
          <Hero
            introReady={introReady}
            reducedMotion={reducedMotion}
            onNavigate={scrollToTarget}
          />

          <Ticker />

          <WorkSection reducedMotion={reducedMotion} onOpenProject={handleOpenProject} />

          <ServicesSection
            reducedMotion={reducedMotion}
            onQuickSelectService={handleNavigateToCalculator}
          />

          <CalculatorSection
            selection={selection}
            reducedMotion={reducedMotion}
            onToggleService={handleToggleService}
            onChangeTier={handleChangeTier}
          />

          <ProcessSection reducedMotion={reducedMotion} />
        </main>

        <Footer onNavigate={scrollToTarget} />
      </div>

      <ProjectViewerModal
        project={activeProject}
        reducedMotion={reducedMotion}
        onClose={handleCloseProject}
        onBuildSimilar={handleNavigateToCalculator}
      />
    </>
  );
}

export default App;
