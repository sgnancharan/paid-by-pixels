import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap, MOTION_EASE, ScrollTrigger } from '../motion/gsapConfig';
import { useIsFinePointer } from '../motion/useMotionPreferences';
import { MagneticButton } from './MagneticButton';
import { PixelSculpture } from './PixelSculpture';

interface HeroProps {
  readonly introReady: boolean;
  readonly reducedMotion: boolean;
  readonly onNavigate: (selector: string) => void;
}

const HEADLINE_LINES = [
  { text: 'PIXELS', outline: false },
  { text: 'THAT', outline: true },
  { text: 'PAY.', outline: false },
] as const;

export function Hero({ introReady, reducedMotion, onNavigate }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const artRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const finePointer = useIsFinePointer();
  const completedEntranceRef = useRef<boolean>(false);

  // Entrance choreography synchronized with preloader exit (StrictMode-safe + failure-safe)
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const chars = hero.querySelectorAll<HTMLElement>('h1 .char');
    const copy = hero.querySelector<HTMLElement>('.hero-copy');
    const meta = hero.querySelector<HTMLElement>('.hero-meta');
    const art = hero.querySelector<HTMLElement>('.art');
    const foot = hero.querySelector<HTMLElement>('.hero-foot');

    const revealImmediately = () => {
      gsap.set([chars, copy, meta, art, foot], {
        clearProps: 'transform,opacity,clipPath',
      });
      completedEntranceRef.current = true;
    };

    if (reducedMotion || completedEntranceRef.current) {
      revealImmediately();
      return;
    }

    if (!introReady) {
      gsap.set(chars, { yPercent: 115, opacity: 0 });
      gsap.set([copy, meta, foot], { y: 18, opacity: 0 });
      gsap.set(art, { clipPath: 'inset(0 0 100% 0)', opacity: 1 });
      return;
    }

    ensureGsapRegistered();
    const safetyTimer = window.setTimeout(revealImmediately, 1800);

    let ctx: gsap.Context | null = null;
    try {
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: MOTION_EASE },
          onComplete: () => {
            completedEntranceRef.current = true;
            window.clearTimeout(safetyTimer);
          },
        });

        tl.fromTo(
          meta,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6 },
          0,
        )
          .fromTo(
            chars,
            { yPercent: 115, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.9,
              stagger: 0.028,
            },
            0.06,
          )
          .fromTo(
            art,
            { clipPath: 'inset(0 0 100% 0)', opacity: 1 },
            {
              clipPath: 'inset(0 0 0% 0)',
              duration: 0.95,
            },
            0.14,
          )
          .fromTo(
            [copy, foot],
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.1,
            },
            0.26,
          );
      }, hero);
    } catch {
      revealImmediately();
    }

    return () => {
      window.clearTimeout(safetyTimer);
      ctx?.revert();
    };
  }, [introReady, reducedMotion]);

  // Scroll-driven sculpture transformation
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || reducedMotion) {
      scrollProgressRef.current = 0;
      return;
    }

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, hero);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion]);

  // Subtle inertial mouse-driven pointer tracking on the sculpture container
  useEffect(() => {
    const art = artRef.current;
    if (!art || !finePointer || reducedMotion) {
      pointerRef.current = { x: 0, y: 0 };
      if (art) {
        art.style.removeProperty('--mx');
        art.style.removeProperty('--my');
      }
      return;
    }

    const onMove = (event: PointerEvent) => {
      const rect = art.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      pointerRef.current = { x: nx * 2, y: ny * 2 };
      art.style.setProperty('--mx', `${nx * 24}px`);
      art.style.setProperty('--my', `${ny * 24}px`);
    };

    const onLeave = () => {
      pointerRef.current = { x: 0, y: 0 };
      art.style.setProperty('--mx', '0px');
      art.style.setProperty('--my', '0px');
    };

    art.addEventListener('pointermove', onMove);
    art.addEventListener('pointerleave', onLeave);

    return () => {
      art.removeEventListener('pointermove', onMove);
      art.removeEventListener('pointerleave', onLeave);
    };
  }, [finePointer, reducedMotion]);

  return (
    <section ref={heroRef} className="hero frame">
      <div className="hero-meta">
        <span className="mono">Independent digital studio / IN</span>
        <span className="availability mono">
          <i className="dot" aria-hidden="true" /> Open for projects
        </span>
      </div>

      <div className="hero-body">
        <div>
          <h1 aria-label="Pixels that pay.">
            {HEADLINE_LINES.map((line) => (
              <span
                key={line.text}
                className={line.outline ? 'line outline' : 'line'}
                aria-hidden="true"
              >
                <span className="word">
                  {Array.from(line.text).map((char, idx) => (
                    <span key={`${line.text}-${idx}`} className="char">
                      {char}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </h1>

          <div className="hero-copy">
            <p>
              Design that gets you noticed. Websites, careers and brands — made to look as good as
              they deserve.
            </p>
            <MagneticButton
              as="a"
              className="pill dark"
              href="#builder"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#builder');
              }}
            >
              Get a quote <span className="arrow" aria-hidden="true">↗</span>
            </MagneticButton>
          </div>
        </div>

        <div ref={artRef} className="art" aria-label="Animated pixel sculpture">
          <div className="arttop mono">
            <span>FIG. 01 / PXP</span>
            <span>DESIGN IN MOTION</span>
          </div>
          <div className="tag mono">Made to stand out.</div>

          <PixelSculpture
            reducedMotion={reducedMotion}
            scrollProgressRef={scrollProgressRef}
            pointerRef={pointerRef}
          />

          <div className="artbottom mono">
            <span>001 — Digital craft</span>
            <span>↗ Studio concept</span>
          </div>
        </div>
      </div>

      <div className="hero-foot">
        <a
          href="#work"
          className="mono"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#work');
          }}
        >
          <span className="scroll-icon" aria-hidden="true">
            ↓
          </span>{' '}
          Scroll to explore
        </a>
        <span className="mono">Strategy / Design / Development</span>
      </div>
    </section>
  );
}
