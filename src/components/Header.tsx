import { useCallback, useEffect, useRef, useState } from 'react';
import { MagneticButton } from './MagneticButton';

interface HeaderProps {
  readonly onNavigate: (selector: string) => void;
}

interface NavItem {
  readonly id: 'work' | 'services' | 'builder';
  readonly href: string;
  readonly label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'work', href: '#work', label: 'Work' },
  { id: 'services', href: '#services', label: 'Services' },
  { id: 'builder', href: '#builder', label: 'Pricing' },
];

export function Header({ onNavigate }: HeaderProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const lineRef = useRef<HTMLSpanElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [activeId, setActiveId] = useState<string | null>(null);

  const moveUnderline = useCallback((el: HTMLAnchorElement | null) => {
    const line = lineRef.current;
    if (!line) return;
    if (!el) {
      line.style.width = '0px';
      return;
    }
    line.style.width = `${el.offsetWidth}px`;
    line.style.transform = `translateX(${el.offsetLeft}px)`;
  }, []);

  useEffect(() => {
    const ids = ['work', 'services', 'builder'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            setActiveId(id);
            moveUnderline(linkRefs.current[id] ?? null);
          }
        }
      },
      { rootMargin: '-20% 0px -50% 0px' },
    );

    for (const id of ids) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }

    return () => observer.disconnect();
  }, [moveUnderline]);

  useEffect(() => {
    const onResize = () => {
      if (activeId) {
        moveUnderline(linkRefs.current[activeId] ?? null);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [activeId, moveUnderline]);

  return (
    <header className="top frame">
      <a
        href="#top"
        className="brand"
        aria-label="Paid by Pixels home"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('#top');
        }}
      >
        <span className="mark" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <span>
          paid by
          <br />
          pixels.
        </span>
      </a>

      <nav
        ref={navRef}
        className="nav"
        aria-label="Main navigation"
        onPointerLeave={() => moveUnderline(activeId ? (linkRefs.current[activeId] ?? null) : null)}
      >
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            ref={(node) => {
              linkRefs.current[item.id] = node;
            }}
            href={item.href}
            onPointerEnter={(e) => moveUnderline(e.currentTarget)}
            onFocus={(e) => moveUnderline(e.currentTarget)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(item.href);
            }}
          >
            {item.label}
          </a>
        ))}
        <span ref={lineRef} className="navline" aria-hidden="true" />
      </nav>

      <MagneticButton
        as="a"
        className="pill"
        href="#builder"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('#builder');
        }}
      >
        Start a project <span className="arrow" aria-hidden="true">↗</span>
      </MagneticButton>
    </header>
  );
}
