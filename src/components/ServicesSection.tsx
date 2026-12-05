import { useEffect, useRef } from 'react';
import { SERVICES, type ServiceId } from '../data/services';
import { formatINR } from '../lib/pricing';
import { ensureGsapRegistered, gsap, MOTION_EASE } from '../motion/gsapConfig';

interface ServicesSectionProps {
  readonly reducedMotion: boolean;
  readonly onQuickSelectService: (serviceId: ServiceId) => void;
}

export function ServicesSection({
  reducedMotion,
  onQuickSelectService,
}: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const targets = section.querySelectorAll<HTMLElement>('.section-head, .service-row');
    if (reducedMotion) {
      gsap.set(targets, { clearProps: 'transform,opacity' });
      return;
    }

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const head = section.querySelector<HTMLElement>('.section-head');
      const rows = gsap.utils.toArray<HTMLElement>('.service-row', section);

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
              start: 'top 86%',
              once: true,
            },
          },
        );
      }

      if (rows.length > 0) {
        gsap.fromTo(
          rows,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.04,
            ease: MOTION_EASE,
            scrollTrigger: {
              trigger: '#serviceRows',
              start: 'top 94%',
              once: true,
            },
          },
        );
      }
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="services frame" id="services">
      <div className="section-head">
        <div>
          <span className="mono">02 / The menu</span>
          <h2>What we do.</h2>
        </div>
        <p>
          One studio, six ways to make an impact. Choose a service to configure your own package.
        </p>
      </div>

      <div id="serviceRows">
        {SERVICES.map((service) => (
          <article key={service.id} className="service-row">
            <span className="mono">{service.code}</span>
            <div className="service-title-wrap">
              <h3>{service.name}</h3>
              {service.headline ? <div className="mono service-tagline">{service.headline}</div> : null}
            </div>
            <div className="service-desc-wrap">
              <p>{service.description}</p>
              {service.offerings && service.offerings.length > 0 ? (
                <details className="service-offerings">
                  <summary className="mono">Supported workflows ({service.offerings.length})</summary>
                  <ul>
                    {service.offerings.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  {service.scopeNote ? <p className="fine">{service.scopeNote}</p> : null}
                </details>
              ) : null}
            </div>
            <span className="cost">From {formatINR(service.packages[0].price)}</span>
            <button
              type="button"
              aria-label={`Configure ${service.name}`}
              onClick={() => onQuickSelectService(service.id)}
            >
              ↗
            </button>
          </article>
        ))}
      </div>

      <p className="fine">
        Digital deliverables only. Domain registration, hosting, API credits, AI token costs,
        printing, ad spend, ongoing maintenance and third-party subscriptions are separate unless
        explicitly included. Final scope is confirmed by our team.
      </p>
    </section>
  );
}
