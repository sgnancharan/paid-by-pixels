import { formatPackageOptionLabel, GOOGLE_FORM_SERVICE_LABELS } from '../data/services';
import { normalizeEntryId, type GoogleFormConfig } from './env';
import { buildBreakdownText, formatINR, type EstimateSummary } from './pricing';

export const MAX_REQUIREMENTS_LENGTH = 1500;
export const MAX_REFERENCE_LENGTH = 400;
export const MAX_GOOGLE_FORM_URL_LENGTH = 2048;

const APPROVED_GOOGLE_FORMS_PATH = /^\/forms\/d\/(?:e\/[A-Za-z0-9_-]+|[A-Za-z0-9_-]+)\/viewform\/?$/;

export interface GoogleFormBuildInput {
  readonly config: GoogleFormConfig;
  readonly estimate: EstimateSummary;
  readonly requirements?: string;
  readonly reference?: string;
}

export type GoogleFormBuildResult =
  | {
      readonly ok: true;
      readonly href: string;
    }
  | {
      readonly ok: false;
      readonly reason:
        | 'empty-selection'
        | 'unconfigured'
        | 'invalid-url'
        | 'invalid-entries'
        | 'url-too-long';
      readonly message: string;
      readonly fallbackFormHref?: string;
      readonly copyText?: string;
    };

export function validateGoogleFormDestination(rawUrl: string): URL | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;
  if (parsed.hostname !== 'docs.google.com') return null;
  if (parsed.username !== '' || parsed.password !== '') return null;
  if (parsed.port !== '') return null;
  if (!APPROVED_GOOGLE_FORMS_PATH.test(parsed.pathname)) return null;

  // Strip any existing query parameters or fragments before constructing fresh URL
  parsed.search = '';
  parsed.hash = '';
  return parsed;
}

interface ValidatedEntries {
  readonly services: string;
  readonly packages: string;
  readonly estimate: string;
  readonly requirements: string;
  readonly reference: string;
}

function validateAndNormalizeEntries(
  entries: GoogleFormConfig['entries'],
): ValidatedEntries | null {
  const services = normalizeEntryId(entries.services);
  const packages = normalizeEntryId(entries.packages);
  const estimate = normalizeEntryId(entries.estimate);
  const requirements = normalizeEntryId(entries.requirements);
  const reference = normalizeEntryId(entries.reference);

  if (
    services === null ||
    packages === null ||
    estimate === null ||
    requirements === null ||
    reference === null
  ) {
    return null;
  }

  if (!services || !packages || !estimate) {
    return null;
  }

  const configured = [services, packages, estimate, requirements, reference].filter(Boolean);
  if (new Set(configured).size !== configured.length) {
    return null;
  }

  return {
    services,
    packages,
    estimate,
    requirements,
    reference,
  };
}

export function isGoogleFormConfigured(config: GoogleFormConfig): boolean {
  return Boolean(
    config.url && config.entries.services && config.entries.packages && config.entries.estimate,
  );
}

export function composeCustomRequirements(
  requirements: string,
  reference: string,
  hasVariablePlus: boolean,
  mergeReferenceIntoRequirements: boolean,
): string {
  const trimmedReq = requirements.trim();
  const trimmedRef = reference.trim();
  const sections: string[] = [];

  if (trimmedReq) {
    sections.push(`Project Requirements:\n${trimmedReq}`);
  }

  if (
    mergeReferenceIntoRequirements &&
    trimmedRef &&
    !trimmedReq.includes(trimmedRef)
  ) {
    sections.push(`Reference Links:\n${trimmedRef}`);
  }

  if (hasVariablePlus) {
    sections.push(
      'Pricing Note:\nThis estimate includes a starting-price package. Final pricing is subject to project scope and team confirmation.',
    );
  } else if (sections.length > 0) {
    sections.push('Pricing Note:\nFinal pricing is subject to scope confirmation.');
  }

  return sections.join('\n\n');
}

export function buildGoogleFormUrl({
  config,
  estimate,
  requirements = '',
  reference = '',
}: GoogleFormBuildInput): GoogleFormBuildResult {
  if (estimate.items.length === 0) {
    return {
      ok: false,
      reason: 'empty-selection',
      message: 'Select at least one service to generate your Google Form request.',
    };
  }

  if (!isGoogleFormConfigured(config)) {
    return {
      ok: false,
      reason: 'unconfigured',
      message:
        'Preview only — Google Forms integration is not configured yet (set VITE_GOOGLE_FORM_URL and entry IDs in .env.local). You can copy your project breakdown above.',
    };
  }

  const destination = validateGoogleFormDestination(config.url);
  if (!destination) {
    return {
      ok: false,
      reason: 'invalid-url',
      message:
        'Configured VITE_GOOGLE_FORM_URL must be an HTTPS docs.google.com/forms/.../viewform URL without credentials or custom ports.',
    };
  }

  const normalizedEntries = validateAndNormalizeEntries(config.entries);
  if (!normalizedEntries) {
    return {
      ok: false,
      reason: 'invalid-entries',
      message:
        'Configured Google Forms entry IDs are invalid or duplicated. Verify your environment configuration.',
    };
  }

  // Repeated parameters for checkbox field
  for (const item of estimate.items) {
    const formLabel = GOOGLE_FORM_SERVICE_LABELS[item.service.id];
    destination.searchParams.append(normalizedEntries.services, formLabel);
  }

  // Readable package summary from centralized pricing model
  const packagesSummary = estimate.items
    .map(
      ({ service, pkg }) =>
        `${service.name} — ${formatPackageOptionLabel(pkg)} (${formatINR(pkg.price, pkg.plus)})`,
    )
    .join('\n');
  destination.searchParams.set(normalizedEntries.packages, packagesSummary);

  // Numeric-only estimated price for Google Form field
  destination.searchParams.set(normalizedEntries.estimate, String(estimate.total));

  const mergeReferenceIntoRequirements = !normalizedEntries.reference;
  const composedRequirements = composeCustomRequirements(
    requirements,
    reference,
    estimate.hasVariablePlus,
    mergeReferenceIntoRequirements,
  );

  if (composedRequirements && normalizedEntries.requirements) {
    destination.searchParams.set(normalizedEntries.requirements, composedRequirements);
  }

  const trimmedRef = reference.trim();
  if (trimmedRef && normalizedEntries.reference) {
    destination.searchParams.set(normalizedEntries.reference, trimmedRef);
  }

  if (destination.href.length > MAX_GOOGLE_FORM_URL_LENGTH) {
    const blankForm = validateGoogleFormDestination(config.url);
    return {
      ok: false,
      reason: 'url-too-long',
      message:
        'Your requirements exceed the safe URL length for automatic pre-filling. Copy your full project breakdown below, open the Google Form, and paste it directly.',
      fallbackFormHref: blankForm?.href,
      copyText: buildBreakdownText(estimate, requirements, reference),
    };
  }

  return {
    ok: true,
    href: destination.href,
  };
}
