export type ResumeVariant = 'ats' | 'editorial';

export interface ResumeExperience {
  readonly role: string;
  readonly company: string;
  readonly period: string;
  readonly location: string;
  readonly bullets: readonly string[];
}

export interface ResumeProject {
  readonly name: string;
  readonly stack: string;
  readonly detail: string;
}

export interface ResumeConceptData {
  readonly disclaimer: string;
  readonly name: string;
  readonly title: string;
  readonly contact: {
    readonly email: string;
    readonly phone: string;
    readonly location: string;
    readonly website: string;
  };
  readonly summary: string;
  readonly experience: readonly ResumeExperience[];
  readonly projects: readonly ResumeProject[];
  readonly education: {
    readonly degree: string;
    readonly institution: string;
    readonly year: string;
  };
  readonly skills: readonly string[];
  readonly achievements: readonly string[];
}

export const FICTIONAL_RESUME: ResumeConceptData = {
  disclaimer: 'Fictional studio concept — sample deliverable by Paid by Pixels',
  name: 'Ananya Deshmukh',
  title: 'Senior Product Designer & Design Systems Lead',
  contact: {
    email: 'ananya.deshmukh@example.com',
    phone: '+91 000-000-0000',
    location: 'Bengaluru, IN',
    website: 'ananya-deshmukh.example',
  },
  summary:
    'Product designer with 6+ years crafting accessible digital products, tokenized design systems, and developer-ready UI architectures. Proven track record simplifying complex workflows and improving conversion across web and mobile.',
  experience: [
    {
      role: 'Lead Product Designer',
      company: 'Kora Ledger Systems',
      period: '2023 – Present',
      location: 'Bengaluru',
      bullets: [
        'Architected a 48-component WCAG 2.2 AA design system shared across 4 product squads, cutting UI engineering handoff time by 35%.',
        'Redesigned merchant onboarding and multi-step invoice checkout, lifting completion rate by 28% on mobile.',
      ],
    },
    {
      role: 'Senior UI/UX Designer',
      company: 'Northstar Interactive',
      period: '2020 – 2023',
      location: 'Mumbai',
      bullets: [
        'Led end-to-end research, wireframing, and high-fidelity prototyping for 12 web and SaaS product launches.',
        'Established automated Figma-to-CSS variable token pipelines paired with Storybook visual regression reviews.',
      ],
    },
    {
      role: 'Product Design Associate',
      company: 'Loomworks Digital',
      period: '2018 – 2020',
      location: 'Pune',
      bullets: [
        'Conducted 40+ moderated usability sessions to streamline merchant reporting tables and keyboard navigation.',
      ],
    },
  ],
  projects: [
    {
      name: 'Prism Token Engine',
      stack: 'Figma Variables · Style Dictionary · CSS',
      detail: 'Multi-theme design token pipeline validating foreground/background contrast ratios at build time.',
    },
    {
      name: 'Meridian Checkout Architecture',
      stack: 'UX Research · Prototyping · Accessibility',
      detail: 'Keyboard-first invoice payment flow reducing average task completion from 3m 40s to 52s.',
    },
  ],
  education: {
    degree: 'B.Des in Visual Communication',
    institution: 'Institute of Design & Craft (Fictional Sample)',
    year: '2014 – 2018',
  },
  skills: [
    'Design Systems',
    'Figma & Variables',
    'Accessibility (WCAG AA)',
    'UX Research',
    'Information Architecture',
    'Interactive Prototyping',
    'HTML / CSS / TypeScript',
    'Design Tokens',
  ],
  achievements: [
    'Speaker — India Design Systems Exchange (2024): "Tokens Without Friction"',
    'Winner — South Asia Digital Craft Merit for Accessible Fintech UI (2023)',
  ],
};
