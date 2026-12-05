import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '../motion/gsapConfig';
import { markIntroSeen, shouldPlayIntro } from '../motion/introSession';

interface PreloaderProps {
  readonly reducedMotion: boolean;
  readonly onComplete: () => void;
}

const TILE_COUNT = 48; // 8x6 pixel grid
const SAFETY_TIMEOUT_MS = 2400;

export function Preloader({ reducedMotion, onComplete }: PreloaderProps) {
  const [active, setActive] = useState<boolean>(() => shouldPlayIntro(reducedMotion));
  const [percent, setPercent] = useState<number>(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef<boolean>(false);

  useEffect(() => {
    const finish = () => {
      setActive(false);
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    };

    if (reducedMotion || !active) {
      finish();
      return;
    }

    ensureGsapRegistered();
    const root = rootRef.current;
    const fill = fillRef.current;
    if (!root || !fill) {
      finish();
      return;
    }

    markIntroSeen();

    // Guarantee preloader can never permanently block the application
    const safetyTimer = window.setTimeout(finish, SAFETY_TIMEOUT_MS);

    let ctx: gsap.Context | null = null;
    try {
      ctx = gsap.context(() => {
        const progressState = { value: 0 };
        const tiles = root.querySelectorAll<HTMLElement>('.preloader-tile');
        const hud = root.querySelectorAll<HTMLElement>(
          '.preloader-bar, .preloader-center, .preloader-foot',
        );
        const markCells = root.querySelectorAll<HTMLElement>('.preloader-mark i');

        const tl = gsap.timeline({
          onComplete: finish,
        });

        tl.fromTo(
          markCells,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: (idx) => (idx === 1 || idx === 3 || idx === 8 ? 0 : 1),
            duration: 0.24,
            stagger: 0.02,
            ease: 'back.out(1.4)',
          },
          0,
        )
          .to(
            progressState,
            {
              value: 100,
              duration: 0.58,
              ease: 'power2.inOut',
              onUpdate: () => {
                const rounded = Math.round(progressState.value);
                setPercent(rounded);
                gsap.set(fill, { scaleX: progressState.value / 100 });
              },
            },
            0.05,
          )
          .to(
            hud,
            {
              opacity: 0,
              y: -12,
              duration: 0.2,
              ease: 'power2.in',
            },
            0.66,
          )
          .to(
            tiles,
            {
              scaleY: 0,
              transformOrigin: 'top center',
              duration: 0.4,
              stagger: {
                amount: 0.22,
                from: 'random',
              },
              ease: 'expo.inOut',
            },
            0.72,
          );
      }, root);
    } catch {
      finish();
    }

    return () => {
      window.clearTimeout(safetyTimer);
      ctx?.revert();
    };
  }, [active, reducedMotion, onComplete]);

  if (!active || reducedMotion) {
    return null;
  }

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true" data-testid="preloader">
      <div className="preloader-grid">
        {Array.from({ length: TILE_COUNT }, (_, idx) => (
          <div key={idx} className="preloader-tile" />
        ))}
      </div>

      <div className="preloader-bar mono">
        <span>Paid by Pixels / Studio</span>
        <span>Studio edition</span>
      </div>

      <div className="preloader-center">
        <div className="preloader-mark">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="preloader-percent">{String(percent).padStart(3, '0')}</div>
        <div className="preloader-track">
          <div ref={fillRef} className="preloader-fill" />
        </div>
      </div>

      <div className="preloader-foot mono">
        <span>Strategy / Design / Development</span>
        <span>Independent digital craft</span>
      </div>
    </div>
  );
}
