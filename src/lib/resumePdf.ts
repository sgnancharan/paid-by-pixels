import {
  FICTIONAL_RESUME,
  type ResumeConceptData,
  type ResumeVariant,
} from '../data/resumeConcept';

export const A4_WIDTH_PT = 595.28;
export const A4_HEIGHT_PT = 841.89;

type PdfFontName = 'F1' | 'F2';

// Standard Adobe AFM glyph widths (in 1/1000 em) for ASCII 32..126 in Helvetica & Helvetica-Bold
// Ensures accurate point-width text measurement and line wrapping without external dependencies.
const HELVETICA_WIDTHS: readonly number[] = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];

const HELVETICA_BOLD_WIDTHS: readonly number[] = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
  975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
  333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
  611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];

function sanitizeAscii(text: string): string {
  return text
    .replace(/–|—/g, '-')
    .replace(/·/g, '|')
    .replace(/’|‘/g, "'")
    .replace(/“|”/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfString(text: string): string {
  return sanitizeAscii(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

export function measurePdfTextWidth(text: string, font: PdfFontName, fontSize: number): number {
  const safe = sanitizeAscii(text);
  const table = font === 'F2' ? HELVETICA_BOLD_WIDTHS : HELVETICA_WIDTHS;
  let units = 0;

  for (let i = 0; i < safe.length; i++) {
    const code = safe.charCodeAt(i);
    const idx = code - 32;
    units += idx >= 0 && idx < table.length ? table[idx] : 556;
  }

  return (units / 1000) * fontSize;
}

export function wrapPdfTextToWidth(
  text: string,
  font: PdfFontName,
  fontSize: number,
  maxWidthPt: number,
): string[] {
  const words = sanitizeAscii(text).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || measurePdfTextWidth(candidate, font, fontSize) <= maxWidthPt) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class PdfPageStreamBuilder {
  readonly pages: string[][] = [[]];
  currentPage = 0;

  private ops(): string[] {
    return this.pages[this.currentPage];
  }

  addPage(): number {
    this.pages.push([]);
    this.currentPage = this.pages.length - 1;
    return this.currentPage;
  }

  setPage(index: number): void {
    while (this.pages.length <= index) {
      this.pages.push([]);
    }
    this.currentPage = index;
  }

  rectFill(x: number, y: number, w: number, h: number, rgb: string): void {
    this.ops().push(`${rgb} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  }

  rectStroke(x: number, y: number, w: number, h: number, rgb: string, lineWidth = 0.75): void {
    this.ops().push(
      `${rgb} RG ${lineWidth.toFixed(2)} w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`,
    );
  }

  line(x1: number, y1: number, x2: number, y2: number, rgb: string, lineWidth = 0.65): void {
    this.ops().push(
      `${rgb} RG ${lineWidth.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`,
    );
  }

  text(
    str: string,
    x: number,
    y: number,
    font: PdfFontName,
    size: number,
    rgb = '0.09 0.09 0.08',
  ): void {
    this.ops().push(
      `BT ${rgb} rg /${font} ${size.toFixed(2)} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfString(str)}) Tj ET`,
    );
  }

  textRight(
    str: string,
    rightX: number,
    y: number,
    font: PdfFontName,
    size: number,
    rgb = '0.09 0.09 0.08',
  ): void {
    const w = measurePdfTextWidth(str, font, size);
    this.text(str, rightX - w, y, font, size, rgb);
  }
}

function buildAtsResumePages(resume: ResumeConceptData): string[][] {
  const b = new PdfPageStreamBuilder();
  const marginX = 48;
  const rightX = A4_WIDTH_PT - marginX;
  const contentWidth = rightX - marginX;
  const bottomLimit = 54;
  let y = 806;

  const ensureSpace = (neededPt: number) => {
    if (y - neededPt < bottomLimit) {
      b.addPage();
      y = 796;
      b.text(`${resume.name} — ${resume.disclaimer.toUpperCase()} (CONT.)`, marginX, y, 'F1', 7.5, '0.42 0.42 0.38');
      y -= 10;
      b.line(marginX, y, rightX, y, '0.76 0.75 0.71', 0.6);
      y -= 20;
    }
  };

  const drawSectionHeading = (heading: string) => {
    ensureSpace(34);
    y -= 6;
    b.text(heading, marginX, y, 'F2', 10.5, '0.09 0.09 0.08');
    y -= 5;
    b.line(marginX, y, rightX, y, '0.18 0.18 0.16', 0.85);
    y -= 15;
  };

  // Top fictional concept disclaimer with generous breathing room above candidate name
  b.text(resume.disclaimer.toUpperCase(), marginX, y, 'F1', 8, '0.40 0.40 0.36');
  y -= 9;
  b.line(marginX, y, rightX, y, '0.78 0.77 0.72', 0.6);
  y -= 28;

  // Candidate header
  b.text(resume.name, marginX, y, 'F2', 22, '0.09 0.09 0.08');
  y -= 18;
  b.text(resume.title, marginX, y, 'F1', 11.5, '0.24 0.24 0.21');
  y -= 15;
  b.text(
    `${resume.contact.email}  |  ${resume.contact.phone}  |  ${resume.contact.location}  |  ${resume.contact.website}`,
    marginX,
    y,
    'F1',
    9,
    '0.35 0.35 0.31',
  );
  y -= 10;
  b.line(marginX, y, rightX, y, '0.09 0.09 0.08', 1.5);
  y -= 16;

  // Summary
  drawSectionHeading('SUMMARY');
  for (const line of wrapPdfTextToWidth(resume.summary, 'F1', 10, contentWidth)) {
    ensureSpace(14);
    b.text(line, marginX, y, 'F1', 10, '0.14 0.14 0.12');
    y -= 14;
  }

  // Experience
  drawSectionHeading('EXPERIENCE');
  for (const exp of resume.experience) {
    const titleStr = `${exp.role} — ${exp.company}`;
    const metaStr = `${exp.period} · ${exp.location}`;
    ensureSpace(32);
    b.text(titleStr, marginX, y, 'F2', 10.2, '0.09 0.09 0.08');
    b.textRight(metaStr, rightX, y, 'F1', 9.2, '0.38 0.38 0.34');
    y -= 14.5;

    for (const bullet of exp.bullets) {
      const wrapped = wrapPdfTextToWidth(bullet, 'F1', 9.6, contentWidth - 18);
      wrapped.forEach((line, idx) => {
        ensureSpace(13.5);
        if (idx === 0) {
          b.text('-', marginX + 6, y, 'F2', 9.6, '0.09 0.09 0.08');
        }
        b.text(line, marginX + 16, y, 'F1', 9.6, '0.16 0.16 0.14');
        y -= 13.5;
      });
    }
    y -= 6;
  }

  // Projects
  drawSectionHeading('SELECTED PROJECTS');
  for (const proj of resume.projects) {
    ensureSpace(30);
    b.text(proj.name, marginX, y, 'F2', 10.2, '0.09 0.09 0.08');
    b.textRight(proj.stack, rightX, y, 'F1', 8.8, '0.38 0.38 0.34');
    y -= 13.5;
    for (const line of wrapPdfTextToWidth(proj.detail, 'F1', 9.6, contentWidth - 8)) {
      ensureSpace(13.5);
      b.text(line, marginX + 4, y, 'F1', 9.6, '0.16 0.16 0.14');
      y -= 13.5;
    }
    y -= 5;
  }

  // Education
  drawSectionHeading('EDUCATION');
  ensureSpace(22);
  b.text(resume.education.degree, marginX, y, 'F2', 10.2, '0.09 0.09 0.08');
  b.textRight(
    `${resume.education.institution} · ${resume.education.year}`,
    rightX,
    y,
    'F1',
    9.2,
    '0.35 0.35 0.31',
  );
  y -= 16;

  // Technical Skills
  drawSectionHeading('TECHNICAL SKILLS');
  for (const line of wrapPdfTextToWidth(resume.skills.join('  |  '), 'F1', 9.8, contentWidth)) {
    ensureSpace(14);
    b.text(line, marginX, y, 'F1', 9.8, '0.14 0.14 0.12');
    y -= 14;
  }

  // Achievements
  drawSectionHeading('ACHIEVEMENTS');
  for (const ach of resume.achievements) {
    const wrapped = wrapPdfTextToWidth(ach, 'F1', 9.6, contentWidth - 18);
    wrapped.forEach((line, idx) => {
      ensureSpace(13.5);
      if (idx === 0) {
        b.text('-', marginX + 6, y, 'F2', 9.6, '0.09 0.09 0.08');
      }
      b.text(line, marginX + 16, y, 'F1', 9.6, '0.16 0.16 0.14');
      y -= 13.5;
    });
  }

  return b.pages;
}

function buildEditorialResumePages(resume: ResumeConceptData): string[][] {
  const b = new PdfPageStreamBuilder();
  const marginX = 40;
  const pageRightX = A4_WIDTH_PT - marginX;
  const headerBottomY = 708;
  const gutterX = 374;
  const leftX = marginX;
  const leftWidth = gutterX - 16 - leftX; // ~318pt
  const rightColX = gutterX + 16;
  const rightColWidth = pageRightX - rightColX; // ~165pt
  const bottomLimit = 52;

  // Warm paper background tint & dark ink editorial banner matching website preview
  b.rectFill(0, 0, A4_WIDTH_PT, A4_HEIGHT_PT, '0.984 0.980 0.957');
  b.rectFill(0, headerBottomY, A4_WIDTH_PT, A4_HEIGHT_PT - headerBottomY, '0.090 0.090 0.082');

  // Header left: Acid-green concept badge + Candidate Name + Role (generous spacing)
  b.text(resume.disclaimer.toUpperCase(), leftX, 816, 'F2', 7.5, '0.835 1.000 0.247');
  b.text(resume.name, leftX, 774, 'F2', 24, '0.957 0.953 0.925');
  b.text(resume.title, leftX, 750, 'F1', 10.5, '0.840 0.835 0.796');

  // Header right: Contact stack aligned neatly to right margin
  b.textRight(resume.contact.email, pageRightX, 786, 'F1', 8.8, '0.840 0.835 0.796');
  b.textRight(resume.contact.phone, pageRightX, 771, 'F1', 8.8, '0.840 0.835 0.796');
  b.textRight(resume.contact.location, pageRightX, 756, 'F1', 8.8, '0.840 0.835 0.796');
  b.textRight(resume.contact.website, pageRightX, 741, 'F1', 8.8, '0.835 1.000 0.247');

  // Vertical divider on page 0
  b.line(gutterX, 686, gutterX, bottomLimit, '0.831 0.824 0.780', 0.75);

  let leftPage = 0;
  let leftY = 674;
  let rightPage = 0;
  let rightY = 674;

  const ensureLeftSpace = (needed: number) => {
    if (leftY - needed < bottomLimit) {
      leftPage += 1;
      b.setPage(leftPage);
      if (b.pages[leftPage].length === 0) {
        b.rectFill(0, 0, A4_WIDTH_PT, A4_HEIGHT_PT, '0.984 0.980 0.957');
        b.text(
          `${resume.name.toUpperCase()} — ${resume.disclaimer.toUpperCase()} (CONT.)`,
          leftX,
          808,
          'F2',
          7.5,
          '0.35 0.35 0.31',
        );
        b.line(leftX, 798, pageRightX, 798, '0.78 0.77 0.72', 0.6);
      }
      leftY = 776;
    } else {
      b.setPage(leftPage);
    }
  };

  const drawLeftHeading = (label: string) => {
    ensureLeftSpace(30);
    leftY -= 4;
    b.text(label, leftX, leftY, 'F2', 9.2, '0.090 0.090 0.082');
    leftY -= 5;
    b.line(leftX, leftY, leftX + leftWidth, leftY, '0.76 0.75 0.71', 0.7);
    leftY -= 14;
  };

  // Left Column: 01 / PROFILE
  drawLeftHeading('01 / PROFILE');
  for (const line of wrapPdfTextToWidth(resume.summary, 'F1', 9.4, leftWidth)) {
    ensureLeftSpace(13.5);
    b.text(line, leftX, leftY, 'F1', 9.4, '0.15 0.15 0.13');
    leftY -= 13.5;
  }
  leftY -= 6;

  // Left Column: 02 / EXPERIENCE
  drawLeftHeading('02 / EXPERIENCE');
  for (const exp of resume.experience) {
    ensureLeftSpace(28);
    const periodW = measurePdfTextWidth(exp.period, 'F1', 8.5);
    const headerMaxW = leftWidth - periodW - 10;
    const roleHeader = `${exp.role} · ${exp.company}`;
    const headerLines = wrapPdfTextToWidth(roleHeader, 'F2', 9.6, headerMaxW);
    headerLines.forEach((hLine, i) => {
      ensureLeftSpace(13);
      b.text(hLine, leftX, leftY, 'F2', 9.6, '0.09 0.09 0.08');
      if (i === 0) {
        b.textRight(exp.period, leftX + leftWidth, leftY, 'F1', 8.5, '0.38 0.38 0.34');
      }
      leftY -= 13;
    });

    for (const bullet of exp.bullets) {
      const lines = wrapPdfTextToWidth(bullet, 'F1', 9.0, leftWidth - 14);
      lines.forEach((line, idx) => {
        ensureLeftSpace(12.6);
        if (idx === 0) {
          b.text('-', leftX + 2, leftY, 'F2', 9.0, '0.09 0.09 0.08');
        }
        b.text(line, leftX + 12, leftY, 'F1', 9.0, '0.18 0.18 0.16');
        leftY -= 12.6;
      });
    }
    leftY -= 7;
  }

  // Left Column: 03 / FEATURED WORK
  drawLeftHeading('03 / FEATURED WORK');
  for (const proj of resume.projects) {
    ensureLeftSpace(30);
    b.text(proj.name, leftX, leftY, 'F2', 9.6, '0.09 0.09 0.08');
    leftY -= 11.5;
    b.text(proj.stack, leftX, leftY, 'F1', 8.2, '0.40 0.40 0.36');
    leftY -= 12;
    for (const line of wrapPdfTextToWidth(proj.detail, 'F1', 9.0, leftWidth)) {
      ensureLeftSpace(12.6);
      b.text(line, leftX, leftY, 'F1', 9.0, '0.18 0.18 0.16');
      leftY -= 12.6;
    }
    leftY -= 6;
  }

  // Right Column (Sidebar)
  const ensureRightSpace = (needed: number) => {
    if (rightY - needed < bottomLimit) {
      rightPage += 1;
      b.setPage(rightPage);
      if (b.pages[rightPage].length === 0) {
        b.rectFill(0, 0, A4_WIDTH_PT, A4_HEIGHT_PT, '0.984 0.980 0.957');
        b.text(
          `${resume.name.toUpperCase()} — ${resume.disclaimer.toUpperCase()} (CONT.)`,
          leftX,
          808,
          'F2',
          7.5,
          '0.35 0.35 0.31',
        );
        b.line(leftX, 798, pageRightX, 798, '0.78 0.77 0.72', 0.6);
      }
      rightY = 776;
    } else {
      b.setPage(rightPage);
    }
  };

  const drawRightHeading = (label: string) => {
    ensureRightSpace(28);
    rightY -= 4;
    b.text(label, rightColX, rightY, 'F2', 9.2, '0.09 0.09 0.08');
    rightY -= 5;
    b.line(rightColX, rightY, rightColX + rightColWidth, rightY, '0.76 0.75 0.71', 0.7);
    rightY -= 15;
  };

  // Sidebar: SKILLS (crisp tag rows)
  drawRightHeading('SKILLS');
  let chipX = rightColX;
  for (const skill of resume.skills) {
    const labelW = measurePdfTextWidth(skill, 'F1', 8.4);
    const chipW = labelW + 12;
    if (chipX + chipW > rightColX + rightColWidth) {
      chipX = rightColX;
      rightY -= 20;
    }
    ensureRightSpace(22);
    b.rectStroke(chipX, rightY - 4, chipW, 15, '0.71 0.70 0.66', 0.65);
    b.text(skill, chipX + 6, rightY, 'F1', 8.4, '0.12 0.12 0.10');
    chipX += chipW + 5;
  }
  rightY -= 26;

  // Sidebar: EDUCATION
  drawRightHeading('EDUCATION');
  for (const line of wrapPdfTextToWidth(resume.education.degree, 'F2', 9.2, rightColWidth)) {
    ensureRightSpace(12.5);
    b.text(line, rightColX, rightY, 'F2', 9.2, '0.09 0.09 0.08');
    rightY -= 12.5;
  }
  for (const line of wrapPdfTextToWidth(resume.education.institution, 'F1', 8.8, rightColWidth)) {
    ensureRightSpace(12);
    b.text(line, rightColX, rightY, 'F1', 8.8, '0.24 0.24 0.21');
    rightY -= 12;
  }
  ensureRightSpace(14);
  b.text(resume.education.year, rightColX, rightY, 'F1', 8.4, '0.40 0.40 0.36');
  rightY -= 18;

  // Sidebar: RECOGNITION
  drawRightHeading('RECOGNITION');
  for (const ach of resume.achievements) {
    const lines = wrapPdfTextToWidth(ach, 'F1', 8.8, rightColWidth - 10);
    lines.forEach((line, idx) => {
      ensureRightSpace(12);
      if (idx === 0) {
        b.text('-', rightColX, rightY, 'F2', 8.8, '0.09 0.09 0.08');
      }
      b.text(line, rightColX + 8, rightY, 'F1', 8.8, '0.18 0.18 0.16');
      rightY -= 12;
    });
    rightY -= 4;
  }

  // Editorial footer stamp on page 0
  b.setPage(0);
  b.rectFill(rightColX, 54, rightColWidth, 26, '0.090 0.090 0.082');
  b.text('PAID BY PIXELS / SAMPLE', rightColX + 8, 69, 'F2', 7.2, '0.835 1.000 0.247');
  b.text('Fictional Studio Concept', rightColX + 8, 59, 'F1', 7.2, '0.957 0.953 0.925');

  return b.pages;
}

export function generateSampleResumePdfBytes(
  variant: ResumeVariant,
  resume: ResumeConceptData = FICTIONAL_RESUME,
): Uint8Array {
  const pageStreams =
    variant === 'editorial' ? buildEditorialResumePages(resume) : buildAtsResumePages(resume);

  // Object allocation:
  // 1 = Catalog, 2 = Pages, 3 = F1 (Helvetica), 4 = F2 (Helvetica-Bold)
  // Then for each page i: PageObj (5 + i*2), ContentObj (6 + i*2)
  const objects: string[] = [];
  const pageObjectIds: number[] = [];

  for (let i = 0; i < pageStreams.length; i++) {
    pageObjectIds.push(5 + i * 2);
  }

  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageStreams.length} >>\nendobj\n`,
  );
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');

  for (let i = 0; i < pageStreams.length; i++) {
    const pageId = 5 + i * 2;
    const contentId = pageId + 1;
    const streamBody = pageStreams[i].join('\n');

    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4_WIDTH_PT.toFixed(2)} ${A4_HEIGHT_PT.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`,
    );
    objects.push(
      `${contentId} 0 obj\n<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream\nendobj\n`,
    );
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}

export function createSampleResumePdfBlob(variant: ResumeVariant): Blob {
  const bytes = generateSampleResumePdfBytes(variant);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new Blob([buffer], { type: 'application/pdf' });
}

export function getSampleResumeFilename(variant: ResumeVariant): string {
  return variant === 'ats'
    ? 'Ananya_Deshmukh_ATS_Resume_Concept.pdf'
    : 'Ananya_Deshmukh_Editorial_Resume_Concept.pdf';
}
