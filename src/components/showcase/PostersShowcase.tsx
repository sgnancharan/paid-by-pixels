import { useState } from 'react';

interface PostersShowcaseProps {
  readonly mode: 'card' | 'modal';
}

type PosterFormat = 'poster' | 'banner';

export function PostersShowcase({ mode }: PostersShowcaseProps) {
  const [format, setFormat] = useState<PosterFormat>('poster');

  if (mode === 'card') {
    return (
      <div className="visual v6">
        <div className="inner">
          <div className="pst-diptych">
            <div className="pst-a3">
              <div className="pst-crop mono">
                <span>A3 · 297×420 MM</span>
                <span>1:1.414</span>
              </div>
              <div className="pst-title">
                MAKE
                <br />
                SOME
                <br />
                NOISE.
              </div>
              <div className="pst-sun" aria-hidden="true" />
              <div className="pst-meta mono">
                <span>AFTER HOURS VOL. 01 · OCT 18</span>
                <span>STUDIO WAREHOUSE · FICTIONAL EVENT</span>
              </div>
            </div>

            <div className="pst-banner">
              <div className="pst-banner-top mono">
                <span>16:9 WEB &amp; STAGE BANNER</span>
                <span>POSTERS / BANNERS CONCEPT</span>
              </div>
              <div className="pst-banner-main">
                <div>
                  <h5>AFTER HOURS · VOL. 01</h5>
                  <p>An evening of live modular sets, spatial sound &amp; independent print.</p>
                </div>
                <div className="pst-banner-pill mono">OCT 18 · 20:00 IST</div>
              </div>
              <div className="pst-banner-bars" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="showcase-modal-stage">
      <div className="showcase-toolbar" role="toolbar" aria-label="Poster and banner format switcher">
        <div className="showcase-tabs" role="tablist" aria-label="Poster and banner formats">
          <button
            type="button"
            role="tab"
            aria-selected={format === 'poster'}
            className={format === 'poster' ? 'is-active' : ''}
            onClick={() => setFormat('poster')}
          >
            Event Poster (A3 · 297×420mm)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={format === 'banner'}
            className={format === 'banner' ? 'is-active' : ''}
            onClick={() => setFormat('banner')}
          >
            Promotional Banner (16:9)
          </button>
        </div>
        <span className="mono showcase-meta-tag">
          {format === 'poster'
            ? '297 × 420 MM · A3 PROPORTION (1:1.414)'
            : '1920 × 1080 PX · 16:9 DIGITAL BANNER'}
        </span>
      </div>

      <div className="pst-modal-wrap">
        {format === 'poster' ? (
          <div className="pst-a3 pst-a3-large">
            <div className="pst-crop mono">
              <span>AFTER HOURS / SERIES 01</span>
              <span>A3 · 297 × 420 MM</span>
            </div>
            <div className="pst-title">
              MAKE
              <br />
              SOME
              <br />
              NOISE.
            </div>
            <div className="pst-sun" aria-hidden="true" />
            <div className="pst-lineup">
              <div>
                <span className="mono">LINEUP (FICTIONAL)</span>
                <strong>KAVYA RAO · MODULAR SET · NOCTURNE COLLECTIVE</strong>
              </div>
              <div className="mono">
                OCT 18 · 20:00 · WAREHOUSE 04, INDIRANAGAR · FICTIONAL STUDIO CONCEPT
              </div>
            </div>
          </div>
        ) : (
          <div className="pst-banner pst-banner-large">
            <div className="pst-banner-top mono">
              <span>PROMOTIONAL DIGITAL BANNER · 16:9</span>
              <span>FICTIONAL EVENT SERIES</span>
            </div>
            <div className="pst-banner-main">
              <div>
                <h5>AFTER HOURS — VOL. 01</h5>
                <p>Live modular electronics, spatial projection, and independent print fair.</p>
              </div>
              <div className="pst-banner-pill mono">OCT 18 · WAREHOUSE 04</div>
            </div>
            <div className="pst-banner-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
