import { useState } from 'react';
import solisSerumImg from '../../assets/showcase/solis-serum.webp';

interface AdvertisementsShowcaseProps {
  readonly mode: 'card' | 'modal';
}

type AdFormat = 'feed' | 'carousel' | 'story';

const AD_FORMATS: ReadonlyArray<{
  id: AdFormat;
  label: string;
  ratioLabel: string;
  headline: string;
  subcopy: string;
  cta: string;
  badge: string;
}> = [
  {
    id: 'feed',
    label: '1:1 Feed Square',
    ratioLabel: '1080 × 1080 · INSTAGRAM / META FEED',
    headline: 'GLOW WITHOUT NOISE.',
    subcopy: 'Cold-pressed saffron & squalane barrier drops. Formulated for humid mornings.',
    cta: 'Shop Drop 04 · ₹1,290',
    badge: 'SOLIS BOTANICS · FICTIONAL AD CONCEPT',
  },
  {
    id: 'carousel',
    label: '4:5 Portrait Carousel',
    ratioLabel: '1080 × 1350 · PAID SOCIAL CAROUSEL',
    headline: '03 DROPS. ZERO FILLERS.',
    subcopy: '100% cold-pressed botanical actives in UV-shielded amber glass. Dermatologist tested.',
    cta: 'Claim Launch Kit ↗',
    badge: 'CARD 01 / 03 · STUDIO CONCEPT',
  },
  {
    id: 'story',
    label: '9:16 Story / Reel',
    ratioLabel: '1080 × 1920 · VERTICAL STORY AD',
    headline: 'SKIN FIRST. ALWAYS.',
    subcopy: 'Small-batch botanical serum · Restocks Friday · Fictional campaign mockup.',
    cta: 'Swipe for Drop 04 ↑',
    badge: 'VERTICAL AD VARIATION',
  },
];

export function AdvertisementsShowcase({ mode }: AdvertisementsShowcaseProps) {
  const [format, setFormat] = useState<AdFormat>('feed');
  const activeAd = AD_FORMATS.find((f) => f.id === format) ?? AD_FORMATS[0];

  if (mode === 'card') {
    return (
      <div className="visual v2">
        <div className="inner">
          <div className="ad-gallery-stage">
            <div className="ad-card-main">
              <img
                src={solisSerumImg}
                alt="Solis Botanics amber glass serum bottle on dark basalt stone"
                loading="lazy"
                decoding="async"
              />
              <div className="ad-card-overlay">
                <span className="mono ad-badge">SOLIS BOTANICS · AD CONCEPT</span>
                <h4>
                  GLOW
                  <br />
                  WITHOUT
                  <br />
                  NOISE.
                </h4>
                <p>Cold-pressed barrier serum · 30ml</p>
                <span className="ad-cta-pill">Shop Drop 04 · ₹1,290 ↗</span>
              </div>
            </div>

            <div className="ad-card-story" aria-hidden="true">
              <span className="mono">9:16</span>
              <strong>SKIN FIRST.</strong>
              <small>Story variation</small>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="showcase-modal-stage">
      <div className="showcase-toolbar" role="toolbar" aria-label="Advertisement format switcher">
        <div className="showcase-tabs" role="tablist" aria-label="Ad aspect ratios">
          {AD_FORMATS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={format === item.id}
              className={format === item.id ? 'is-active' : ''}
              onClick={() => setFormat(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="mono showcase-meta-tag">{activeAd.ratioLabel}</span>
      </div>

      <div className="ad-preview-wrap">
        <div className={`ad-unit ad-unit-${activeAd.id}`}>
          <img
            src={solisSerumImg}
            alt="Solis Botanics botanical serum product creative"
            loading="lazy"
            decoding="async"
          />
          <div className="ad-unit-copy">
            <span className="mono ad-badge">{activeAd.badge}</span>
            <h4>{activeAd.headline}</h4>
            <p>{activeAd.subcopy}</p>
            <div className="ad-unit-meta">
              <span className="ad-cta-pill">{activeAd.cta}</span>
              <span className="mono">Fictional brand · Studio concept</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
