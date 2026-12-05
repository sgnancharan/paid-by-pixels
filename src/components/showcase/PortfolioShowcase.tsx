import { useState } from 'react';

interface PortfolioShowcaseProps {
  readonly mode: 'card' | 'modal';
}

type PortfolioTab = 'work' | 'experience' | 'contact';

const PORTFOLIO_DATA = {
  name: 'Jules Verma',
  role: 'Creative Frontend Engineer',
  location: 'Bengaluru, IN',
  email: 'hello@julesverma.example',
  intro:
    'Designing and engineering expressive web interfaces, WebGL motion systems, and high-craft product experiences.',
  skills: ['TypeScript', 'React', 'Three.js / WebGL', 'GSAP', 'Design Systems', 'WCAG Accessibility'],
  projects: [
    {
      id: 'kinetix',
      year: '2026',
      title: 'Kinetix Audio Engine',
      category: 'Interactive Web App',
      summary:
        'Browser-based polyphonic synthesizer and real-time waveform visualizer running at 60 FPS with WebAudio worklets.',
      metrics: 'Zero external audio deps · 18ms latency',
    },
    {
      id: 'nordic-type',
      year: '2025',
      title: 'Nordic Type Foundry',
      category: 'Variable Font Specimen',
      summary:
        'Editorial type tester allowing live optical-size and weight interpolation with instant OpenType feature toggles.',
      metrics: '14 variable axes · Custom CSS grid',
    },
    {
      id: 'monolith',
      year: '2025',
      title: 'Monolith UI Tokens',
      category: 'Design System',
      summary:
        'Accessible React component architecture and automated token compiler shared across three studio products.',
      metrics: '42 components · Strict keyboard nav',
    },
  ],
  experience: [
    {
      role: 'Senior Creative Engineer',
      company: 'Atelier Code (Fictional)',
      period: '2024 – Present',
      detail: 'Led interactive web builds, GSAP choreography, and frontend architecture for studio launches.',
    },
    {
      role: 'Frontend Developer',
      company: 'Framecraft Labs (Fictional)',
      period: '2022 – 2024',
      detail: 'Built responsive product storefronts, accessibility audits, and custom Three.js product viewers.',
    },
  ],
} as const;

export function PortfolioShowcase({ mode }: PortfolioShowcaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [interactiveOpen, setInteractiveOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<PortfolioTab>('work');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('kinetix');
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const selectedProject =
    PORTFOLIO_DATA.projects.find((p) => p.id === selectedProjectId) ?? PORTFOLIO_DATA.projects[0];

  if (mode === 'card') {
    return (
      <div className="visual v1">
        <div className="inner">
          <div className="pf-window">
            <div className="pf-chrome">
              <span className="mono">JULES VERMA / PORTFOLIO</span>
              <span className="mono pf-pill">AVAILABLE · IN</span>
            </div>

            <div className="pf-hero-mini">
              <div>
                <h4>
                  Interfaces built
                  <br />
                  with precision.
                </h4>
                <p>{PORTFOLIO_DATA.intro}</p>
              </div>
              <div className="pf-skills-mini">
                {PORTFOLIO_DATA.skills.slice(0, 4).map((s) => (
                  <span key={s} className="mono">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="pf-cards-mini">
              {PORTFOLIO_DATA.projects.slice(0, 2).map((proj) => (
                <div key={proj.id} className="pf-mini-card">
                  <div className="pf-mini-top mono">
                    <span>{proj.category}</span>
                    <span>{proj.year}</span>
                  </div>
                  <strong>{proj.title}</strong>
                  <small>{proj.metrics}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.email);
    } catch {
      // Fallback still toggles visual confirmation for demo
    }
    setCopiedEmail(true);
  };

  return (
    <div className="showcase-modal-stage">
      <div className="showcase-toolbar" role="toolbar" aria-label="Portfolio preview controls">
        <div className="showcase-tabs" role="tablist" aria-label="Viewport size">
          <button
            type="button"
            role="tab"
            aria-selected={viewport === 'desktop'}
            className={viewport === 'desktop' ? 'is-active' : ''}
            onClick={() => setViewport('desktop')}
          >
            Desktop
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewport === 'mobile'}
            className={viewport === 'mobile' ? 'is-active' : ''}
            onClick={() => setViewport('mobile')}
          >
            Mobile
          </button>
        </div>

        <button
          type="button"
          className="showcase-action-btn"
          aria-pressed={interactiveOpen}
          onClick={() => setInteractiveOpen((prev) => !prev)}
        >
          {interactiveOpen ? 'Demo Active · Interactive' : 'Open Interactive Demo ▸'}
        </button>
      </div>

      <div className={`showcase-frame-shell is-${viewport}`}>
        <div className="pf-demo">
          <div className="pf-demo-nav">
            <div>
              <strong>{PORTFOLIO_DATA.name}</strong>
              <span className="mono">{PORTFOLIO_DATA.role}</span>
            </div>
            <div className="pf-demo-links" role="tablist" aria-label="Portfolio sections">
              {(['work', 'experience', 'contact'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={activeTab === tab ? 'is-active' : ''}
                  onClick={() => {
                    setInteractiveOpen(true);
                    setActiveTab(tab);
                  }}
                >
                  {tab.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="pf-demo-intro">
            <span className="mono">FICTIONAL PORTFOLIO DEMO · {PORTFOLIO_DATA.location}</span>
            <h4>Interfaces engineered for speed &amp; clarity.</h4>
            <p>{PORTFOLIO_DATA.intro}</p>
            <div className="pf-demo-skills">
              {PORTFOLIO_DATA.skills.map((skill) => (
                <span key={skill} className="mono">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {activeTab === 'work' ? (
            <div className="pf-demo-work">
              <div className="pf-demo-list">
                {PORTFOLIO_DATA.projects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    className={`pf-demo-item ${selectedProjectId === proj.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      setInteractiveOpen(true);
                      setSelectedProjectId(proj.id);
                    }}
                  >
                    <span className="mono">
                      {proj.year} · {proj.category}
                    </span>
                    <strong>{proj.title}</strong>
                  </button>
                ))}
              </div>
              <div className="pf-demo-detail">
                <span className="mono">{selectedProject.category}</span>
                <h5>{selectedProject.title}</h5>
                <p>{selectedProject.summary}</p>
                <div className="mono pf-demo-metrics">{selectedProject.metrics}</div>
              </div>
            </div>
          ) : null}

          {activeTab === 'experience' ? (
            <div className="pf-demo-exp">
              {PORTFOLIO_DATA.experience.map((item) => (
                <div key={item.company} className="pf-exp-row">
                  <div>
                    <strong>{item.role}</strong>
                    <small>{item.company}</small>
                  </div>
                  <span className="mono">{item.period}</span>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === 'contact' ? (
            <div className="pf-demo-contact">
              <span className="mono">FICTIONAL CONTACT SAMPLE</span>
              <h5>Let&apos;s build something deliberate.</h5>
              <p>
                {PORTFOLIO_DATA.email} · {PORTFOLIO_DATA.location}
              </p>
              <button type="button" className="showcase-action-btn" onClick={handleCopyEmail}>
                {copiedEmail ? 'Sample email copied ✓' : `Copy ${PORTFOLIO_DATA.email}`}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
