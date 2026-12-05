import { useState } from 'react';
import { FICTIONAL_RESUME, type ResumeVariant } from '../../data/resumeConcept';
import { createSampleResumePdfBlob, getSampleResumeFilename } from '../../lib/resumePdf';

interface ResumeShowcaseProps {
  readonly mode: 'card' | 'modal';
}

function ResumeDocument({ variant }: { readonly variant: ResumeVariant }) {
  const r = FICTIONAL_RESUME;

  if (variant === 'ats') {
    return (
      <article className="res-doc res-doc-ats" aria-label="ATS-oriented resume sample">
        <div className="res-concept-tag mono">{r.disclaimer}</div>
        <header className="res-ats-head">
          <h4>{r.name}</h4>
          <p className="res-role">{r.title}</p>
          <p className="res-contact">
            {r.contact.email} · {r.contact.phone} · {r.contact.location} · {r.contact.website}
          </p>
        </header>

        <section>
          <h5>SUMMARY</h5>
          <p>{r.summary}</p>
        </section>

        <section>
          <h5>EXPERIENCE</h5>
          {r.experience.map((exp) => (
            <div key={exp.company} className="res-entry">
              <div className="res-entry-top">
                <strong>
                  {exp.role} — {exp.company}
                </strong>
                <span>
                  {exp.period} · {exp.location}
                </span>
              </div>
              <ul>
                {exp.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section>
          <h5>PROJECTS</h5>
          {r.projects.map((p) => (
            <div key={p.name} className="res-entry">
              <div className="res-entry-top">
                <strong>{p.name}</strong>
                <span>{p.stack}</span>
              </div>
              <p>{p.detail}</p>
            </div>
          ))}
        </section>

        <section>
          <h5>EDUCATION</h5>
          <div className="res-entry-top">
            <strong>{r.education.degree}</strong>
            <span>
              {r.education.institution} · {r.education.year}
            </span>
          </div>
        </section>

        <section>
          <h5>TECHNICAL SKILLS</h5>
          <p>{r.skills.join(' · ')}</p>
        </section>

        <section>
          <h5>ACHIEVEMENTS</h5>
          <ul>
            {r.achievements.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
      </article>
    );
  }

  return (
    <article className="res-doc res-doc-editorial" aria-label="Editorial resume sample">
      <div className="res-ed-banner">
        <div>
          <span className="mono res-ed-tag">{r.disclaimer}</span>
          <h4>{r.name}</h4>
          <p className="res-role">{r.title}</p>
        </div>
        <div className="res-ed-contact">
          <span>{r.contact.email}</span>
          <span>{r.contact.phone}</span>
          <span>{r.contact.location}</span>
          <span>{r.contact.website}</span>
        </div>
      </div>

      <div className="res-ed-grid">
        <div className="res-ed-main">
          <section>
            <h5>01 / PROFILE</h5>
            <p>{r.summary}</p>
          </section>

          <section>
            <h5>02 / EXPERIENCE</h5>
            {r.experience.map((exp) => (
              <div key={exp.company} className="res-entry">
                <div className="res-entry-top">
                  <strong>
                    {exp.role} · {exp.company}
                  </strong>
                  <span>{exp.period}</span>
                </div>
                <ul>
                  {exp.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section>
            <h5>03 / FEATURED WORK</h5>
            {r.projects.map((p) => (
              <div key={p.name} className="res-entry">
                <div className="res-entry-top">
                  <strong>{p.name}</strong>
                  <span>{p.stack}</span>
                </div>
                <p>{p.detail}</p>
              </div>
            ))}
          </section>
        </div>

        <aside className="res-ed-side">
          <section>
            <h5>SKILLS</h5>
            <ul className="res-skill-list">
              {r.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>

          <section>
            <h5>EDUCATION</h5>
            <p>
              <strong>{r.education.degree}</strong>
            </p>
            <p>{r.education.institution}</p>
            <p className="mono">{r.education.year}</p>
          </section>

          <section>
            <h5>RECOGNITION</h5>
            <ul>
              {r.achievements.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </article>
  );
}

export function ResumeShowcase({ mode }: ResumeShowcaseProps) {
  const [variant, setVariant] = useState<ResumeVariant>('editorial');
  const [downloadNote, setDownloadNote] = useState('');

  const handleDownloadPdf = () => {
    const blob = createSampleResumePdfBlob(variant);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = getSampleResumeFilename(variant);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadNote(`Downloaded ${getSampleResumeFilename(variant)}`);
  };

  if (mode === 'card') {
    const r = FICTIONAL_RESUME;
    return (
      <div className="visual v3">
        <div className="inner">
          <div className="res-layered-stage">
            <div className="res-sheet res-sheet-back" aria-hidden="true">
              <div className="res-mini-head">
                <span className="mono">ATS FORMAT · SINGLE COLUMN</span>
                <strong>{r.name}</strong>
                <small>{r.title}</small>
              </div>
              <div className="res-mini-block">
                <b>EXPERIENCE</b>
                <p>{r.experience[0].role} — {r.experience[0].company} ({r.experience[0].period})</p>
                <p>{r.experience[1].role} — {r.experience[1].company} ({r.experience[1].period})</p>
              </div>
              <div className="res-mini-block">
                <b>SKILLS</b>
                <p>{r.skills.slice(0, 5).join(' · ')}</p>
              </div>
            </div>

            <div className="res-sheet res-sheet-front">
              <div className="res-front-top">
                <div>
                  <span className="mono res-mini-tag">EDITORIAL RESUME · CONCEPT</span>
                  <h4>{r.name}</h4>
                  <p className="res-mini-role">{r.title}</p>
                </div>
                <div className="res-mini-meta mono">
                  <span>{r.contact.location}</span>
                  <span>{r.contact.email}</span>
                </div>
              </div>
              <div className="res-front-cols">
                <div>
                  <h5>SUMMARY</h5>
                  <p>{r.summary}</p>
                  <h5>EXPERIENCE</h5>
                  <p>
                    <strong>{r.experience[0].role}</strong> · {r.experience[0].company}
                  </p>
                  <p>{r.experience[0].bullets[0]}</p>
                </div>
                <div>
                  <h5>PROJECTS</h5>
                  <p>
                    <strong>{r.projects[0].name}</strong>
                  </p>
                  <p>{r.projects[0].detail}</p>
                  <h5>EDUCATION</h5>
                  <p>{r.education.degree}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="showcase-modal-stage showcase-resume-stage">
      <div className="showcase-toolbar" role="toolbar" aria-label="Resume variant controls">
        <div className="showcase-tabs" role="tablist" aria-label="Resume format">
          <button
            type="button"
            role="tab"
            aria-selected={variant === 'editorial'}
            className={variant === 'editorial' ? 'is-active' : ''}
            onClick={() => {
              setVariant('editorial');
              setDownloadNote('');
            }}
          >
            Premium Editorial
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={variant === 'ats'}
            className={variant === 'ats' ? 'is-active' : ''}
            onClick={() => {
              setVariant('ats');
              setDownloadNote('');
            }}
          >
            ATS-Oriented
          </button>
        </div>

        <button type="button" className="showcase-action-btn" onClick={handleDownloadPdf}>
          Download Sample PDF ↓
        </button>
      </div>

      {downloadNote ? (
        <div className="mono showcase-status" role="status">
          {downloadNote}
        </div>
      ) : null}

      <div className="res-scroll-frame" tabIndex={0} aria-label="Full resume document preview">
        <ResumeDocument variant={variant} />
      </div>
    </div>
  );
}
