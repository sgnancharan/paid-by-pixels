import { useEffect, useRef } from 'react';
import type { StudioProject } from '../data/projects';
import type { ServiceId } from '../data/services';
import { ensureGsapRegistered, gsap, MOTION_EASE } from '../motion/gsapConfig';
import { MagneticButton } from './MagneticButton';
import { ProjectVisual } from './ProjectVisual';

interface ProjectViewerModalProps {
  readonly project: StudioProject | null;
  readonly reducedMotion: boolean;
  readonly onClose: () => void;
  readonly onBuildSimilar: (serviceId: ServiceId) => void;
}

export function ProjectViewerModal({
  project,
  reducedMotion,
  onClose,
  onBuildSimilar,
}: ProjectViewerModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const visualWrapRef = useRef<HTMLDivElement | null>(null);
  const infoRef = useRef<HTMLDivElement | null>(null);
  const suppressCloseCallbackRef = useRef<boolean>(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!project) {
      if (dialog.open) {
        suppressCloseCallbackRef.current = true;
        dialog.close();
      }
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }
    closeBtnRef.current?.focus({ preventScroll: true });

    if (reducedMotion) {
      gsap.set([dialog, visualWrapRef.current, infoRef.current], {
        clearProps: 'clipPath,transform,opacity',
      });
      return;
    }

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        dialog,
        { clipPath: 'inset(100% 0 0 0)' },
        { clipPath: 'inset(0% 0 0 0)', duration: 0.45, ease: MOTION_EASE },
      );
      if (visualWrapRef.current) {
        gsap.fromTo(
          visualWrapRef.current,
          { scale: 0.96, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.5, delay: 0.08, ease: MOTION_EASE },
        );
      }
      if (infoRef.current) {
        gsap.fromTo(
          infoRef.current.children,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.48, stagger: 0.05, delay: 0.12, ease: MOTION_EASE },
        );
      }
    }, dialog);

    return () => {
      ctx.revert();
    };
  }, [project, reducedMotion]);

  const handleCloseEvent = () => {
    if (suppressCloseCallbackRef.current) {
      suppressCloseCallbackRef.current = false;
      return;
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      id="projectDialog"
      aria-labelledby="dialogTitle"
      onClose={handleCloseEvent}
    >
      {project ? (
        <>
          <div className="dialog-top">
            <span className="mono">
              Paid by Pixels / {project.serviceCategory}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              id="closeProject"
              aria-label="Close project viewer"
              onClick={() => dialogRef.current?.close()}
            >
              ×
            </button>
          </div>

          <div className="dialog-content">
            <div ref={visualWrapRef} id="dialogVisual" className="dialog-visual-wrap">
              <ProjectVisual
                variant={project.variant}
                mode="modal"
                reducedMotion={reducedMotion}
                workflowInteractive={project.variant === 'v5'}
              />
            </div>

            <div ref={infoRef} className="dialog-info">
              <span className="mono dialog-category-pill">{project.serviceCategory}</span>
              <span className="mono" id="dialogLabel">
                {project.label}
              </span>
              <h1 id="dialogTitle">{project.title}</h1>
              <p id="dialogDesc">{project.description}</p>

              <div className="dialog-deliverables">
                <span className="mono">Included showcase deliverables</span>
                <ul>
                  {project.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <p className="mono">Illustrative studio concept — not a client commission.</p>
              <MagneticButton
                type="button"
                className="pill"
                id="dialogCTA"
                onClick={() => {
                  const targetService = project.serviceId;
                  suppressCloseCallbackRef.current = true;
                  dialogRef.current?.close();
                  onBuildSimilar(targetService);
                }}
              >
                Build something like this <span className="arrow" aria-hidden="true">↗</span>
              </MagneticButton>
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
