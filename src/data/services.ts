export type PackageTierIndex = 0 | 1 | 2;

export type PackageName = 'Starter' | 'Pro' | 'Premium';

export interface ServicePackage {
  readonly name: PackageName;
  readonly tierLabel?: string;
  readonly price: number;
  readonly plus?: boolean;
  readonly scope: string;
  readonly deliverables?: readonly string[];
}

export type ServiceId =
  | 'portfolio'
  | 'resume'
  | 'website'
  | 'advertisements'
  | 'posters'
  | 'automations';

export interface ServiceItem {
  readonly id: ServiceId;
  readonly code: string;
  readonly name: string;
  readonly headline?: string;
  readonly description: string;
  readonly offerings?: readonly string[];
  readonly scopeNote?: string;
  readonly packages: readonly [ServicePackage, ServicePackage, ServicePackage];
}

export const GOOGLE_FORM_SERVICE_LABELS = {
  portfolio: 'Portfolio Building',
  resume: 'Resume Building',
  website: 'Website Building',
  advertisements: 'Advertisements',
  posters: 'Posters / Banners',
  automations: 'Automations',
} as const satisfies Record<ServiceId, string>;

export const PACKAGE_NAMES: readonly [PackageName, PackageName, PackageName] = [
  'Starter',
  'Pro',
  'Premium',
];

export const SERVICES: readonly ServiceItem[] = [
  {
    id: 'portfolio',
    code: '01',
    name: 'Portfolio Building',
    description: 'Personal websites that turn your work into an impressive introduction.',
    packages: [
      { name: 'Starter', price: 499, scope: 'Single-page portfolio' },
      { name: 'Pro', price: 999, scope: 'Custom layout + motion' },
      { name: 'Premium', price: 1499, scope: 'Advanced interactive portfolio' },
    ],
  },
  {
    id: 'resume',
    code: '02',
    name: 'Resume Building',
    description: 'Clean, professional resumes built to communicate your strengths.',
    packages: [
      { name: 'Starter', price: 149, scope: 'ATS-friendly PDF' },
      { name: 'Pro', price: 299, scope: 'Custom design + editable file' },
      { name: 'Premium', price: 499, scope: 'Targeted resume + cover letter' },
    ],
  },
  {
    id: 'website',
    code: '03',
    name: 'Website Building',
    description: 'Responsive websites for businesses, creators and new ideas.',
    packages: [
      { name: 'Starter', price: 1499, scope: 'Single-page website' },
      { name: 'Pro', price: 2999, scope: 'Up to 5 pages' },
      { name: 'Premium', price: 4999, plus: true, scope: 'Advanced custom website' },
    ],
  },
  {
    id: 'advertisements',
    code: '04',
    name: 'Advertisements',
    description: 'Campaign visuals for local shops, launches and promotions.',
    packages: [
      { name: 'Starter', price: 199, scope: '1 static creative' },
      { name: 'Pro', price: 499, scope: '3 static creatives' },
      { name: 'Premium', price: 999, plus: true, scope: '5 static creatives' },
    ],
  },
  {
    id: 'posters',
    code: '05',
    name: 'Posters / Banners',
    description: 'Digital designs for events, offers and social media.',
    packages: [
      { name: 'Starter', price: 99, scope: '1 digital design' },
      { name: 'Pro', price: 249, scope: 'Custom design + 2 sizes' },
      { name: 'Premium', price: 499, scope: '3 digital designs' },
    ],
  },
  {
    id: 'automations',
    code: '06',
    name: 'n8n Workflow Automation',
    headline: 'Automate the boring. Build the extraordinary.',
    description:
      'Custom n8n workflows that connect your applications, eliminate repetitive tasks and automate your business processes.',
    offerings: [
      'AI agents and LLM workflows',
      'RAG and document-processing workflows',
      'Automated content-generation pipelines',
      'Google Forms and Google Sheets integrations',
      'Email and notification workflows',
      'CRM and lead-management workflows',
      'Webhook and REST API integrations',
      'Data processing and reporting',
      'Scheduled tasks',
      'Social media workflows through supported APIs',
    ],
    scopeNote:
      'Development estimates only. Hosting, API credits, AI token costs, subscriptions, ongoing maintenance and third-party services are separate. Node count alone does not determine complexity; final pricing remains subject to scope confirmation.',
    packages: [
      {
        name: 'Starter',
        tierLabel: 'Quick Flow',
        price: 399,
        scope:
          'Quick Flow · 1 simple workflow · up to 5 nodes · up to 2 app integrations · tested n8n JSON · 1 revision',
        deliverables: [
          'One simple workflow',
          'Up to 5 nodes',
          'Up to 2 application integrations',
          'Basic triggers and actions',
          'Tested importable n8n JSON',
          'Setup instructions',
          'One revision',
        ],
      },
      {
        name: 'Pro',
        tierLabel: 'Smart Flow',
        price: 999,
        plus: true,
        scope:
          'Smart Flow · Up to 15 nodes · up to 4 app integrations · multi-step branching & error handling · 2 revisions',
        deliverables: [
          'Up to 15 nodes',
          'Up to 4 application integrations',
          'Multi-step workflows',
          'Conditional branching and data transformations',
          'API and webhook integrations',
          'Basic error handling',
          'Importable workflow JSON and documentation',
          'Two revisions',
        ],
      },
      {
        name: 'Premium',
        tierLabel: 'Intelligent Flow',
        price: 2499,
        plus: true,
        scope:
          'Intelligent Flow · Custom node count · AI agents, RAG & monitoring · deployment assistance · 3 revisions',
        deliverables: [
          'Custom node count based on confirmed scope',
          'AI agent workflows',
          'RAG integrations where appropriate',
          'Advanced API integrations',
          'Complex conditional logic',
          'Error handling and monitoring',
          'Deployment assistance',
          'Workflow documentation and handover',
          'Three revisions',
        ],
      },
    ],
  },
];

export function formatPackageOptionLabel(pkg: ServicePackage): string {
  return pkg.tierLabel ? `${pkg.name} — ${pkg.tierLabel}` : pkg.name;
}
