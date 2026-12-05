import type { ServiceId } from './services';

export type ProjectVisualVariant = 'v1' | 'v2' | 'v3' | 'v4' | 'v5' | 'v6';

export interface StudioProject {
  readonly id: string;
  readonly title: string;
  readonly label: string;
  readonly serviceCategory: string;
  readonly variant: ProjectVisualVariant;
  readonly serviceId: ServiceId;
  readonly description: string;
  readonly deliverables: readonly string[];
  readonly wide?: boolean;
}

export const STUDIO_PROJECTS: readonly StudioProject[] = [
  {
    id: 'made-of-ideas',
    title: 'Made of Ideas',
    label: '01 / Portfolio concept',
    serviceCategory: 'Portfolio Building',
    variant: 'v1',
    serviceId: 'portfolio',
    description:
      'A personal developer & designer portfolio built for a fictional creative engineer, featuring crisp editorial typography, project case cards, technical stack matrix, experience timeline, and interactive desktop/mobile preview.',
    deliverables: [
      'Responsive hero & personal intro',
      'Featured projects & case studies',
      'Skills, experience & fictional contact',
      'Micro-interactions & keyboard accessibility',
    ],
  },
  {
    id: 'solis-botanics',
    title: 'Solis Botanics',
    label: '02 / Advertisement concept',
    serviceCategory: 'Advertisements',
    variant: 'v2',
    serviceId: 'advertisements',
    description:
      'A multi-format product advertising campaign for a fictional botanical skincare drop, engineered across 1:1 feed square, 4:5 portrait carousel, and 9:16 story/reel variations with sharp visual hierarchy.',
    deliverables: [
      '1:1 Social Feed Square creative',
      '4:5 Portrait Carousel variation',
      '9:16 Story / Reel full-bleed ad',
      'Product callouts & offer framing',
    ],
  },
  {
    id: 'first-impression',
    title: 'First Impression',
    label: '03 / Resume concept',
    serviceCategory: 'Resume Building',
    variant: 'v3',
    serviceId: 'resume',
    description:
      'A complete two-format fictional resume deliverable for candidate Ananya Deshmukh — pairing an ATS-friendly single-column layout with a refined two-column editorial edition and downloadable sample PDFs.',
    deliverables: [
      'ATS-oriented single-column resume',
      'Premium editorial two-column layout',
      'Selectable text & structured sections',
      'Downloadable sample PDF outputs',
    ],
  },
  {
    id: 'verde-objects',
    title: 'Verde Objects',
    label: '04 / Website concept',
    serviceCategory: 'Website Building',
    variant: 'v4',
    serviceId: 'website',
    description:
      'An independent lifestyle storefront concept featuring tactile studio photography, collection filtering, product detail cards, brand story, desktop/mobile viewport preview, and a simulated shopping bag.',
    deliverables: [
      'Brand identity & storefront navigation',
      'Editorial hero & featured collections',
      'Interactive local bag simulation',
      'Responsive desktop & mobile layouts',
    ],
  },
  {
    id: 'after-hours-posters',
    title: 'After Hours Vol. 01',
    label: '05 / Poster & Banner concept',
    serviceCategory: 'Posters / Banners',
    variant: 'v6',
    serviceId: 'posters',
    wide: true,
    description:
      'A typography-driven cultural event identity delivered across an A3 event poster (297 × 420 mm proportion) and a wide 16:9 promotional web banner for a fictional nocturnal music series.',
    deliverables: [
      'A3 Event Poster (297 × 420 mm proportion)',
      '16:9 Promotional Web & Stage Banner',
      'Swiss-editorial typographic grid',
      'Margin & safe-area layout framing',
    ],
  },
  {
    id: 'workflow-intelligence',
    title: 'Workflow Intelligence',
    label: '06 / Automation concept',
    serviceCategory: 'n8n Workflow Automation',
    variant: 'v5',
    serviceId: 'automations',
    wide: true,
    description:
      'An interactive frontend simulation of a custom n8n workflow: incoming Webhook triggers an AI Agent to classify and draft, routes through a Switch branch, and updates Google Sheets and Email automatically.',
    deliverables: [
      'Webhook intake & payload parsing',
      'AI Agent classification node',
      'Conditional Switch routing',
      'Google Sheets & Email actions',
    ],
  },
];
