import { describe, expect, it } from 'vitest';
import { FICTIONAL_RESUME } from '../data/resumeConcept';
import {
  A4_HEIGHT_PT,
  A4_WIDTH_PT,
  createSampleResumePdfBlob,
  generateSampleResumePdfBytes,
  getSampleResumeFilename,
  measurePdfTextWidth,
  wrapPdfTextToWidth,
} from '../lib/resumePdf';

describe('Sample Resume PDF Generator (Phase 2.3)', () => {
  it('uses A4 dimensions, non-dialable placeholder phone, and distinct ATS vs Editorial two-column layouts', () => {
    expect(FICTIONAL_RESUME.contact.phone).toBe('+91 000-000-0000');

    const atsText = new TextDecoder().decode(generateSampleResumePdfBytes('ats'));
    const editorialText = new TextDecoder().decode(generateSampleResumePdfBytes('editorial'));

    // Both valid A4 PDF 1.4 documents
    for (const raw of [atsText, editorialText]) {
      expect(raw.startsWith('%PDF-1.4\n')).toBe(true);
      expect(raw.trimEnd().endsWith('%%EOF')).toBe(true);
      expect(raw).toContain(`/MediaBox [0 0 ${A4_WIDTH_PT.toFixed(2)} ${A4_HEIGHT_PT.toFixed(2)}]`);
      expect(raw).toContain('Ananya Deshmukh');
      expect(raw).toContain('+91 000-000-0000');
      expect(raw).toContain('Kora Ledger Systems');
      expect(raw).toContain('Prism Token Engine');
      expect(raw).toContain('B.Des in Visual Communication');
      expect(raw).toContain('Design Systems');
      expect(raw).toContain('India Design Systems');
      expect(raw).toContain('Accessible Fintech UI');
      expect(raw.toUpperCase()).toContain('FICTIONAL STUDIO CONCEPT');
    }

    // Verify ATS uses standard single-column headings & sufficient separation between disclaimer and name
    expect(atsText).toContain('(SUMMARY) Tj');
    expect(atsText).toContain('(EXPERIENCE) Tj');
    expect(atsText).toContain('(TECHNICAL SKILLS) Tj');

    // Verify Editorial uses genuinely distinct dark header rectangle + two-column X coordinates (> 380pt right column)
    expect(editorialText).toContain('0.090 0.090 0.082 rg 0.00 708.00 595.28 133.89 re f');
    expect(editorialText).toContain('(01 / PROFILE) Tj');
    expect(editorialText).toContain('(02 / EXPERIENCE) Tj');
    expect(editorialText).toContain('(03 / FEATURED WORK) Tj');
    expect(editorialText).toContain('390.00'); // right sidebar column X=390pt

    // Verify clear vertical separation between disclaimer and candidate name (>= 28pt)
    const atsDisclaimerY = Number(atsText.match(/1 0 0 1 [\d.]+ ([\d.]+) Tm \(FICTIONAL/)?.[1]);
    const atsNameY = Number(atsText.match(/1 0 0 1 [\d.]+ ([\d.]+) Tm \(Ananya Deshmukh\)/)?.[1]);
    expect(atsDisclaimerY - atsNameY).toBeGreaterThanOrEqual(30);

    const edDisclaimerY = Number(editorialText.match(/1 0 0 1 [\d.]+ ([\d.]+) Tm \(FICTIONAL/)?.[1]);
    const edNameY = Number(editorialText.match(/1 0 0 1 [\d.]+ ([\d.]+) Tm \(Ananya Deshmukh\)/)?.[1]);
    expect(edDisclaimerY - edNameY).toBeGreaterThanOrEqual(30);

    expect(createSampleResumePdfBlob('ats').type).toBe('application/pdf');
    expect(createSampleResumePdfBlob('editorial').type).toBe('application/pdf');
    expect(getSampleResumeFilename('ats')).toBe('Ananya_Deshmukh_ATS_Resume_Concept.pdf');
    expect(getSampleResumeFilename('editorial')).toBe(
      'Ananya_Deshmukh_Editorial_Resume_Concept.pdf',
    );
  });

  it('wraps lines by measured Helvetica point width and spills overflow cleanly to additional pages without dropping content', () => {
    const sample = 'Design Systems Accessibility Prototyping Typography Engineering';
    const narrowLines = wrapPdfTextToWidth(sample, 'F1', 10, 120);
    expect(narrowLines.length).toBeGreaterThan(2);
    for (const line of narrowLines) {
      expect(measurePdfTextWidth(line, 'F1', 10)).toBeLessThanOrEqual(120);
    }

    // Create oversized resume fixture that cannot fit on a single A4 page
    const longResume = {
      ...FICTIONAL_RESUME,
      experience: Array.from({ length: 12 }, (_, idx) => ({
        ...FICTIONAL_RESUME.experience[0],
        company: `Overflow Test Studio ${idx + 1}`,
      })),
    };

    const atsOverflow = new TextDecoder().decode(generateSampleResumePdfBytes('ats', longResume));
    expect(atsOverflow).toContain('/Count 2');
    expect(atsOverflow).toContain('Overflow Test Studio 12');
    expect(atsOverflow).toContain('India Design Systems');

    const edOverflow = new TextDecoder().decode(generateSampleResumePdfBytes('editorial', longResume));
    expect(edOverflow).toContain('/Count 2');
    expect(edOverflow).toContain('Overflow Test Studio 12');
    expect(edOverflow).toContain('India Design Systems');
  });
});
