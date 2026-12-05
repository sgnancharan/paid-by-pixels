import { useEffect, useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { gsap } from '../motion/gsapConfig';
import { useIsFinePointer, usePrefersReducedMotion } from '../motion/useMotionPreferences';

interface MagneticCommonProps {
  readonly strength?: number;
  readonly children: ReactNode;
}

type MagneticAnchorProps = MagneticCommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    readonly as: 'a';
  };

type MagneticNativeButtonProps = MagneticCommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    readonly as?: 'button';
  };

export type MagneticButtonProps = MagneticAnchorProps | MagneticNativeButtonProps;

export function MagneticButton(props: MagneticButtonProps) {
  const { strength = 0.28, children, as = 'button', ...rest } = props;
  const elRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const finePointer = useIsFinePointer();

  useEffect(() => {
    const el = elRef.current;
    if (!el || reducedMotion || !finePointer) {
      return;
    }

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

    const onMove = (event: PointerEvent) => {
      if ((el as HTMLButtonElement).disabled) return;
      const rect = el.getBoundingClientRect();
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);
      xTo(relX * strength);
      yTo(relY * strength);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.set(el, { clearProps: 'x,y' });
    };
  }, [reducedMotion, finePointer, strength]);

  if (as === 'a') {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        ref={(node) => {
          elRef.current = node;
        }}
        {...anchorProps}
      >
        {children}
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      ref={(node) => {
        elRef.current = node;
      }}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
