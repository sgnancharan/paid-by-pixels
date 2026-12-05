import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap, MOTION_EASE } from '../motion/gsapConfig';

interface ProcessSectionProps {
  readonly reducedMotion: boolean;
}

const PROCESS_STEPS = [
  {
    code: '01 / Request',
    title: 'Tell us your idea.',
    description:
      'Configure your project and send your requirements through our order form.',
  },
  {
    code: '02 / Create',
    title: 'We make it happen.',
    description:
      'Confirm scope, timeline and payment terms. We design, build and share it for review.',
  },
  {
    code: '03 / Deliver',
    title: 'Make your mark.',
    description:
      'Get your final digital deliverables after the agreed revisions and payment.',
  },
] as const;

export function ProcessSection({ reducedMotion }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const targets = section.querySelectorAll<HTMLElement>('.section-head, .step');
    if (reducedMotion) {
      gsap.set(targets, { clearProps: 'transform,opacity' });
      return;
    }

    ensureGsapRegistered();
    let mm: gsap.MatchMedia | null = null;
    const ctx = gsap.context(() => {
      const head = section.querySelector<HTMLElement>('.section-head');
      const steps = gsap.utils.toArray<HTMLElement>('.step', section);

      if (head) {
        gsap.fromTo(
          head,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: MOTION_EASE,
            scrollTrigger: {
              trigger: head,
              start: 'top 88%',
              once: true,
            },
          },
        );
      }

      if (steps.length > 0) {
        gsap.fromTo(
          steps,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.1,
            ease: MOTION_EASE,
            scrollTrigger: {
              trigger: '.processgrid',
              start: 'top 86%',
              once: true,
            },
          },
        );
      }

      mm = gsap.matchMedia();
      mm.add('(min-width: 951px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 18%',
            end: '+=320',
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });

        steps.forEach((step, idx) => {
          tl.to(
            step,
            {
              y: -8,
              duration: 0.35,
              ease: 'power2.out',
            },
            idx * 0.25,
          ).to(
            step,
            {
              y: 0,
              duration: 0.35,
              ease: 'power2.inOut',
            },
            idx * 0.25 + 0.35,
          );
        });
      });
    }, section);

    return () => {
      mm?.revert();
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="process frame">
      <div className="section-head">
        <div>
          <div className="mono">04 / How it works</div>
          <h2>Simple by design.</h2>
        </div>
      </div>

      <div className="processgrid">
        {PROCESS_STEPS.map((step) => (
          <div key={step.code} className="step">
            <span className="mono">{step.code}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
