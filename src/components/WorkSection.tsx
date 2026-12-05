import { useEffect, useRef, useState } from 'react';
import { STUDIO_PROJECTS, type StudioProject } from '../data/projects';
import { ensureGsapRegistered, gsap, MOTION_EASE } from '../motion/gsapConfig';
import { useIsFinePointer } from '../motion/useMotionPreferences';
import { ProjectVisual } from './ProjectVisual';

interface WorkSectionProps {
  readonly reducedMotion: boolean;
  readonly onOpenProject: (project: StudioProject, triggerEl: HTMLButtonElement) => void;
}

export function WorkSection({ reducedMotion, onOpenProject }: WorkSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const finePointer = useIsFinePointer();
  const [workflowRunSignal, setWorkflowRunSignal] = useState<number>(0);
  const [workflowRunning, setWorkflowRunning] = useState<boolean>(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const animatedTargets = section.querySelectorAll<HTMLElement>(
      '.section-head, .section-head h2, .project .visual, .project .visual .inner, .project .captionline',
    );

    if (reducedMotion) {
      gsap.set(animatedTargets, { clearProps: 'transform,opacity,clipPath' });
      return;
    }

    ensureGsapRegistered();
    let mm: gsap.MatchMedia | null = null;
    const ctx = gsap.context(() => {
      const head = section.querySelector<HTMLElement>('.section-head');
      const headTitle = section.querySelector<HTMLElement>('.section-head h2');
      const cards = gsap.utils.toArray<HTMLElement>('.project', section);

      if (head) {
        gsap.fromTo(
          head,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: MOTION_EASE,
            scrollTrigger: {
              trigger: head,
              start: 'top 86%',
              once: true,
            },
          },
        );
      }

      if (headTitle) {
        gsap.fromTo(
          headTitle,
          { x: -16 },
          {
            x: 16,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'center top',
              scrub: true,
            },
          },
        );
      }

      cards.forEach((card, idx) => {
        const visual = card.querySelector<HTMLElement>('.visual');
        const caption = card.querySelector<HTMLElement>('.captionline');
        if (visual) {
          gsap.fromTo(
            visual,
            { clipPath: 'inset(0 0 100% 0)' },
            {
              clipPath: 'inset(0 0 0% 0)',
              duration: 0.95,
              delay: idx % 2 === 1 ? 0.08 : 0,
              ease: MOTION_EASE,
              scrollTrigger: {
                trigger: card,
                start: 'top 86%',
                once: true,
              },
            },
          );
        }
        if (caption) {
          gsap.fromTo(
            caption,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: MOTION_EASE,
              scrollTrigger: {
                trigger: card,
                start: 'top 82%',
                once: true,
              },
            },
          );
        }
      });

      mm = gsap.matchMedia();
      mm.add('(min-width: 721px)', () => {
        const inners = gsap.utils.toArray<HTMLElement>(
          '.project:not(.project-wide) .visual .inner',
          section,
        );
        inners.forEach((inner) => {
          gsap.fromTo(
            inner,
            { y: -22 },
            {
              y: 22,
              ease: 'none',
              scrollTrigger: {
                trigger: inner.closest('.visual'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            },
          );
        });
      });
    }, section);

    return () => {
      mm?.revert();
      ctx.revert();
    };
  }, [reducedMotion]);

  // Controlled subtle cursor-responsive perspective on gallery frames (capped to prevent distortion)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !finePointer || reducedMotion) return;

    const triggers = Array.from(
      section.querySelectorAll<HTMLButtonElement>('.project:not(.project-wide) .project-trigger'),
    );
    const cleanups: Array<() => void> = [];

    for (const trigger of triggers) {
      const stage = trigger.querySelector<HTMLElement>(
        '.pf-window, .ad-gallery-stage, .res-layered-stage, .verde-card-frame',
      );
      if (!stage) continue;

      gsap.set(stage, { transformPerspective: 900 });
      const rxTo = gsap.quickTo(stage, 'rotationX', { duration: 0.45, ease: 'power3.out' });
      const ryTo = gsap.quickTo(stage, 'rotationY', { duration: 0.45, ease: 'power3.out' });

      const onMove = (event: PointerEvent) => {
        const rect = trigger.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        ryTo(nx * 4.5);
        rxTo(-ny * 3.5);
      };

      const onLeave = () => {
        ryTo(0);
        rxTo(0);
      };

      trigger.addEventListener('pointermove', onMove);
      trigger.addEventListener('pointerleave', onLeave);

      cleanups.push(() => {
        trigger.removeEventListener('pointermove', onMove);
        trigger.removeEventListener('pointerleave', onLeave);
        gsap.set(stage, { clearProps: 'rotationX,rotationY,transformPerspective' });
      });
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, [finePointer, reducedMotion]);

  return (
    <section ref={sectionRef} className="work frame" id="work">
      <div className="section-head">
        <div>
          <div className="mono">01 / Studio experiments</div>
          <h2>
            Good work.
            <br />
            <em>Good looks.</em>
          </h2>
        </div>
        <p>
          Six dedicated studio deliverables across web, portfolios, resumes, campaigns, print, and
          n8n automation.
        </p>
      </div>

      <div className="work-track">
        {STUDIO_PROJECTS.map((project) => (
          <article
            key={project.id}
            className={project.wide ? 'project project-wide' : 'project'}
          >
            <button
              type="button"
              className="project-trigger"
              aria-label={`View ${project.title} concept`}
              onClick={(e) => onOpenProject(project, e.currentTarget)}
            >
              <ProjectVisual
                variant={project.variant}
                mode="card"
                reducedMotion={reducedMotion}
                workflowRunSignal={project.variant === 'v5' ? workflowRunSignal : 0}
                onWorkflowStatusChange={
                  project.variant === 'v5'
                    ? (_status, running) => setWorkflowRunning(running)
                    : undefined
                }
              />
            </button>

            {project.variant === 'v5' ? (
              <div className="wf-toolbar">
                <button
                  type="button"
                  className="wf-exec-btn"
                  onClick={() => setWorkflowRunSignal((c) => c + 1)}
                >
                  {workflowRunning ? 'Restart Workflow Demo ↻' : 'Execute Workflow ▸'}
                </button>
                <span className="mono wf-disclaimer">
                  Frontend simulation · Click canvas for full-screen view
                </span>
              </div>
            ) : null}

            <div className="captionline">
              <strong>{project.title}</strong>
              <span className="mono">{project.label}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="worknote mono">
        Fictional studio concepts &amp; interactive prototypes — not commissioned client work.
      </div>
    </section>
  );
}
