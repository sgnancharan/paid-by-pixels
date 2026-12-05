import { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatPackageOptionLabel,
  SERVICES,
  type PackageTierIndex,
  type ServiceId,
} from '../data/services';
import { getGoogleFormConfig } from '../lib/env';
import {
  buildGoogleFormUrl,
  MAX_REFERENCE_LENGTH,
  MAX_REQUIREMENTS_LENGTH,
} from '../lib/googleForms';
import {
  buildBreakdownText,
  computeEstimate,
  formatINR,
  type ServiceSelectionMap,
} from '../lib/pricing';
import { ensureGsapRegistered, gsap, MOTION_EASE } from '../motion/gsapConfig';
import { MagneticButton } from './MagneticButton';

interface CalculatorSectionProps {
  readonly selection: ServiceSelectionMap;
  readonly reducedMotion: boolean;
  readonly onToggleService: (serviceId: ServiceId) => void;
  readonly onChangeTier: (serviceId: ServiceId, tier: PackageTierIndex) => void;
}

export function CalculatorSection({
  selection,
  reducedMotion,
  onToggleService,
  onChangeTier,
}: CalculatorSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [requirements, setRequirements] = useState('');
  const [reference, setReference] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [fallbackCopyText, setFallbackCopyText] = useState<string | null>(null);
  const [directFormHref, setDirectFormHref] = useState<string | null>(null);
  const [displayedTotal, setDisplayedTotal] = useState<number>(0);
  const animatedObjRef = useRef<{ value: number }>({ value: 0 });

  const estimate = useMemo(() => computeEstimate(selection), [selection]);
  const formConfig = useMemo(() => getGoogleFormConfig(), []);

  const checkoutResult = useMemo(
    () =>
      buildGoogleFormUrl({
        config: formConfig,
        estimate,
        requirements,
        reference,
      }),
    [formConfig, estimate, requirements, reference],
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const targets = section.querySelectorAll<HTMLElement>('.section-head, .buildgrid');
    if (reducedMotion) {
      gsap.set(targets, { clearProps: 'transform,opacity' });
      return;
    }

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const head = section.querySelector<HTMLElement>('.section-head');
      const grid = section.querySelector<HTMLElement>('.buildgrid');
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
      if (grid) {
        gsap.fromTo(
          grid,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: MOTION_EASE,
            scrollTrigger: {
              trigger: grid,
              start: 'top 84%',
              once: true,
            },
          },
        );
      }
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      animatedObjRef.current.value = estimate.total;
      setDisplayedTotal(estimate.total);
      return;
    }

    const tween = gsap.to(animatedObjRef.current, {
      value: estimate.total,
      duration: 0.4,
      ease: 'power3.out',
      onUpdate: () => {
        setDisplayedTotal(Math.round(animatedObjRef.current.value));
      },
    });

    return () => {
      tween.kill();
    };
  }, [estimate.total, reducedMotion]);

  useEffect(() => {
    setStatusMessage('');
    setFallbackCopyText(null);
    setDirectFormHref(null);
  }, [selection, requirements, reference]);

  const handleCopy = async () => {
    if (estimate.items.length === 0) return;
    const text = buildBreakdownText(estimate, requirements, reference);
    try {
      await navigator.clipboard.writeText(text);
      setFallbackCopyText(null);
      setStatusMessage('Project breakdown copied.');
    } catch {
      setFallbackCopyText(text);
      setStatusMessage('Clipboard unavailable — copy the selected breakdown below.');
    }
  };

  const handleNativeLinkClick = () => {
    if (!checkoutResult.ok) return;
    setFallbackCopyText(null);
    setDirectFormHref(checkoutResult.href);
    setStatusMessage(
      'Opening pre-filled Google Form in a new tab. Complete your details and submit the form manually to send your request.',
    );
  };

  const handleBlockedOrErrorClick = () => {
    if (checkoutResult.ok) return;
    setStatusMessage(checkoutResult.message);
    setFallbackCopyText(checkoutResult.copyText ?? null);
    setDirectFormHref(checkoutResult.fallbackFormHref ?? null);
  };

  const hasSelection = estimate.items.length > 0;
  const reqRemaining = MAX_REQUIREMENTS_LENGTH - requirements.length;
  const refRemaining = MAX_REFERENCE_LENGTH - reference.length;

  return (
    <section ref={sectionRef} className="builder frame" id="builder">
      <div className="section-head">
        <div>
          <span className="mono">03 / Build your project</span>
          <h2 id="builderHeading" tabIndex={-1}>
            Make it yours.
          </h2>
        </div>
        <p>Pick what you need. See your estimate instantly. No awkward pricing conversations.</p>
      </div>

      <div className="buildgrid">
        <div className="configure">
          <h3>01 / Select services</h3>
          <div className="choose" id="choices" role="group" aria-label="Studio services">
            {SERVICES.map((service) => {
              const isSelected = selection[service.id] !== undefined;
              return (
                <button
                  key={service.id}
                  type="button"
                  className="choice"
                  data-choice={service.id}
                  aria-pressed={isSelected}
                  onClick={() => onToggleService(service.id)}
                >
                  <span>{service.name}</span>
                  <b aria-hidden="true">{isSelected ? '✓' : '+'}</b>
                </button>
              );
            })}
          </div>

          <h3>02 / Choose packages</h3>
          <div id="tiers">
            {hasSelection ? (
              estimate.items.map(({ service, tierIndex, pkg }) => (
                <div key={service.id} className="tier">
                  <div>
                    <strong>{service.name}</strong>
                    <small>{pkg.scope}</small>
                    {pkg.deliverables && pkg.deliverables.length > 0 ? (
                      <ul className="tier-deliverables">
                        {pkg.deliverables.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  <select
                    aria-label={`Package for ${service.name}`}
                    data-tier={service.id}
                    value={tierIndex}
                    onChange={(e) =>
                      onChangeTier(service.id, Number(e.target.value) as PackageTierIndex)
                    }
                  >
                    {service.packages.map((optionPkg, optionIdx) => (
                      <option key={optionPkg.name} value={optionIdx}>
                        {formatPackageOptionLabel(optionPkg)} ·{' '}
                        {formatINR(optionPkg.price, optionPkg.plus)}
                      </option>
                    ))}
                  </select>
                </div>
              ))
            ) : (
              <p className="fine">Select a service to see its packages.</p>
            )}
          </div>

          <label className="field" htmlFor="requirements">
            03 / Tell us what you have in mind
            <textarea
              id="requirements"
              maxLength={MAX_REQUIREMENTS_LENGTH}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Project goals, preferred style, features, apps to connect…"
              aria-describedby="requirementsHint"
            />
          </label>
          <p id="requirementsHint" className="fine field-hint">
            {reqRemaining} / {MAX_REQUIREMENTS_LENGTH} characters remaining. Selected details
            transfer to Google Forms in URL parameters — do not enter passwords, API keys, financial
            credentials or confidential documents.
          </p>

          <label className="field" htmlFor="reference">
            Reference links (optional)
            <input
              id="reference"
              type="text"
              maxLength={MAX_REFERENCE_LENGTH}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Website, Pinterest, Drive link…"
              aria-describedby="referenceHint"
            />
          </label>
          <p id="referenceHint" className="fine field-hint">
            {refRemaining} / {MAX_REFERENCE_LENGTH} characters remaining.
          </p>
        </div>

        <aside className="summary" aria-label="Order summary">
          <div className="mono">Your project / live estimate</div>
          <h3>Order breakdown</h3>
          <div id="items">
            {hasSelection ? (
              estimate.items.map(({ service, pkg }) => (
                <div key={service.id} className="summary-row">
                  <div>
                    {service.name}
                    <small>{formatPackageOptionLabel(pkg)}</small>
                  </div>
                  <b>{formatINR(pkg.price, pkg.plus)}</b>
                </div>
              ))
            ) : (
              <p className="fine">Your selected services will appear here.</p>
            )}
          </div>

          <div className="summary-total">
            <span className="mono">Estimated total / INR</span>
            <strong id="total" aria-hidden="true">
              {formatINR(displayedTotal, estimate.hasVariablePlus)}
            </strong>
            <span
              id="totalLive"
              className="visually-hidden"
              aria-live="polite"
              aria-atomic="true"
            >
              {hasSelection
                ? `Estimated total ${estimate.formattedTotal}`
                : 'Estimated total ₹0'}
            </span>
          </div>

          {hasSelection && checkoutResult.ok ? (
            <MagneticButton
              as="a"
              id="checkout"
              className="submit"
              href={checkoutResult.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleNativeLinkClick}
            >
              <span>Continue to Google Form</span>
              <span className="arrow" aria-hidden="true">
                ↗
              </span>
            </MagneticButton>
          ) : (
            <MagneticButton
              type="button"
              id="checkout"
              className="submit"
              disabled={!hasSelection}
              onClick={handleBlockedOrErrorClick}
            >
              <span>Continue to Google Form</span>
              <span className="arrow" aria-hidden="true">
                ↗
              </span>
            </MagneticButton>
          )}

          <button
            type="button"
            id="copy"
            className="copy"
            disabled={!hasSelection}
            onClick={handleCopy}
          >
            Copy project breakdown
          </button>

          <p className="fine">
            No payment required to submit a request. Estimates are preliminary; node count alone does
            not determine complexity, and our team confirms final scope, timeline and pricing before
            order confirmation. Hosting, domains, API credits, AI tokens, printing and ad spend are
            separate.
          </p>

          <div id="message" className="status-msg" role="status" aria-live="polite">
            {statusMessage}
            {directFormHref ? (
              <div style={{ marginTop: '10px' }}>
                <a
                  href={directFormHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="copy"
                  style={{ color: '#d5ff3f', display: 'inline-block' }}
                >
                  Open Google Form directly ↗
                </a>
              </div>
            ) : null}
            {fallbackCopyText ? (
              <textarea
                readOnly
                aria-label="Project breakdown text"
                value={fallbackCopyText}
                onFocus={(e) => e.currentTarget.select()}
                style={{
                  width: '100%',
                  marginTop: '8px',
                  padding: '8px',
                  background: '#232320',
                  color: '#eeede6',
                  border: '1px solid #54544e',
                }}
                rows={4}
              />
            ) : null}
          </div>
        </aside>
      </div>
    </section>
  );
}
