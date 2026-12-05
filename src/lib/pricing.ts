import {
  formatPackageOptionLabel,
  SERVICES,
  type PackageTierIndex,
  type ServiceId,
  type ServiceItem,
  type ServicePackage,
} from '../data/services';

export type ServiceSelectionMap = Partial<Record<ServiceId, PackageTierIndex>>;

export interface SelectedLineItem {
  readonly service: ServiceItem;
  readonly tierIndex: PackageTierIndex;
  readonly pkg: ServicePackage;
}

export interface EstimateSummary {
  readonly items: readonly SelectedLineItem[];
  readonly total: number;
  readonly hasVariablePlus: boolean;
  readonly formattedTotal: string;
}

export function isValidPackageTierIndex(value: unknown): value is PackageTierIndex {
  return value === 0 || value === 1 || value === 2;
}

export function formatINR(amount: number, plus = false): string {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new RangeError(`Invalid INR amount: ${String(amount)}`);
  }
  const integerAmount = Math.round(amount);
  const formatted = `₹${integerAmount.toLocaleString('en-IN')}`;
  return plus ? `${formatted}+` : formatted;
}

export function computeEstimate(
  selection: ServiceSelectionMap,
  services: readonly ServiceItem[] = SERVICES,
): EstimateSummary {
  const validServiceIds = new Set<string>(services.map((s) => s.id));
  for (const [key, tier] of Object.entries(selection)) {
    if (tier === undefined) continue;
    if (!validServiceIds.has(key)) {
      throw new RangeError(`Unknown service identifier: ${key}`);
    }
    if (!isValidPackageTierIndex(tier)) {
      throw new RangeError(`Invalid package tier index for "${key}": ${String(tier)}`);
    }
  }

  const items: SelectedLineItem[] = [];
  let total = 0;
  let hasVariablePlus = false;

  for (const service of services) {
    const tierIndex = selection[service.id];
    if (tierIndex === undefined) continue;

    const pkg = service.packages[tierIndex];
    if (!pkg || !Number.isInteger(pkg.price) || pkg.price < 0) {
      throw new RangeError(`Invalid package definition for "${service.id}" tier ${tierIndex}`);
    }

    items.push({ service, tierIndex, pkg });
    total += pkg.price;
    if (pkg.plus) {
      hasVariablePlus = true;
    }
  }

  return {
    items,
    total,
    hasVariablePlus,
    formattedTotal: formatINR(total, hasVariablePlus),
  };
}

export function buildBreakdownText(
  estimate: EstimateSummary,
  requirements: string,
  reference: string,
): string {
  const lines: string[] = [
    'Paid by Pixels — Project request',
    ...estimate.items.map(
      ({ service, pkg }) =>
        `${service.name} — ${formatPackageOptionLabel(pkg)}: ${formatINR(pkg.price, pkg.plus)}`,
    ),
    `Estimated total: ${estimate.formattedTotal}`,
    'Note: Estimate only; final scope, timeline and pricing are confirmed by our team. Hosting, domains, API credits, AI token costs, subscriptions, printing and ad spend are separate.',
  ];

  const req = requirements.trim();
  const ref = reference.trim();

  if (req) {
    lines.push(`Requirements: ${req}`);
  }
  if (ref) {
    lines.push(`Reference: ${ref}`);
  }

  return lines.join('\n');
}
