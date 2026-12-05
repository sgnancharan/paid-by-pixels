import { describe, expect, it } from 'vitest';
import { SERVICES, type PackageTierIndex, type ServiceId } from '../data/services';
import { buildBreakdownText, computeEstimate, formatINR } from '../lib/pricing';

describe('Pricing & Calculator Arithmetic (Phase 2.1 — 6 Services / 18 Packages)', () => {
  it('verifies all 18 individual service packages match the approved pricing table', () => {
    expect(SERVICES).toHaveLength(6);

    const expected: Record<ServiceId, readonly [number, number, number]> = {
      portfolio: [499, 999, 1499],
      resume: [149, 299, 499],
      website: [1499, 2999, 4999],
      advertisements: [199, 499, 999],
      posters: [99, 249, 499],
      automations: [399, 999, 2499],
    };

    const expectedFormatted: Record<ServiceId, readonly [string, string, string]> = {
      portfolio: ['₹499', '₹999', '₹1,499'],
      resume: ['₹149', '₹299', '₹499'],
      website: ['₹1,499', '₹2,999', '₹4,999+'],
      advertisements: ['₹199', '₹499', '₹999+'],
      posters: ['₹99', '₹249', '₹499'],
      automations: ['₹399', '₹999+', '₹2,499+'],
    };

    for (const service of SERVICES) {
      expect(service.packages).toHaveLength(3);
      ([0, 1, 2] as const).forEach((tier) => {
        const estimate = computeEstimate({ [service.id]: tier });
        expect(estimate.total).toBe(expected[service.id][tier]);
        expect(estimate.formattedTotal).toBe(expectedFormatted[service.id][tier]);
      });
    }
  });

  it('verifies all Phase 2 and Phase 2.1 service combinations', () => {
    // Phase 2 combinations preserved
    expect(computeEstimate({ portfolio: 1, resume: 0 }).formattedTotal).toBe('₹1,148');
    expect(computeEstimate({ resume: 1, website: 2 }).formattedTotal).toBe('₹5,298+');
    expect(computeEstimate({ advertisements: 0, posters: 0 }).formattedTotal).toBe('₹298');

    // Phase 2.1 n8n Workflow Automation packages & combinations
    const autoStarter = computeEstimate({ automations: 0 });
    expect(autoStarter.total).toBe(399);
    expect(autoStarter.hasVariablePlus).toBe(false);
    expect(autoStarter.formattedTotal).toBe('₹399');

    const autoPro = computeEstimate({ automations: 1 });
    expect(autoPro.total).toBe(999);
    expect(autoPro.hasVariablePlus).toBe(true);
    expect(autoPro.formattedTotal).toBe('₹999+');

    const autoPremium = computeEstimate({ automations: 2 });
    expect(autoPremium.total).toBe(2499);
    expect(autoPremium.hasVariablePlus).toBe(true);
    expect(autoPremium.formattedTotal).toBe('₹2,499+');

    const autoProPortfolioPro = computeEstimate({ automations: 1, portfolio: 1 });
    expect(autoProPortfolioPro.total).toBe(1998);
    expect(autoProPortfolioPro.hasVariablePlus).toBe(true);
    expect(autoProPortfolioPro.formattedTotal).toBe('₹1,998+');

    const autoPremWebsitePrem = computeEstimate({ automations: 2, website: 2 });
    expect(autoPremWebsitePrem.total).toBe(7498);
    expect(autoPremWebsitePrem.hasVariablePlus).toBe(true);
    expect(autoPremWebsitePrem.formattedTotal).toBe('₹7,498+');

    // All six Starter packages = ₹2,844
    const allStarter = computeEstimate({
      portfolio: 0,
      resume: 0,
      website: 0,
      advertisements: 0,
      posters: 0,
      automations: 0,
    });
    expect(allStarter.total).toBe(2844);
    expect(allStarter.hasVariablePlus).toBe(false);
    expect(allStarter.formattedTotal).toBe('₹2,844');

    // All six Pro packages = ₹6,044+
    const allPro = computeEstimate({
      portfolio: 1,
      resume: 1,
      website: 1,
      advertisements: 1,
      posters: 1,
      automations: 1,
    });
    expect(allPro.total).toBe(6044);
    expect(allPro.hasVariablePlus).toBe(true);
    expect(allPro.formattedTotal).toBe('₹6,044+');

    // All six Premium packages = ₹10,994+
    const allPremium = computeEstimate({
      portfolio: 2,
      resume: 2,
      website: 2,
      advertisements: 2,
      posters: 2,
      automations: 2,
    });
    expect(allPremium.total).toBe(10994);
    expect(allPremium.hasVariablePlus).toBe(true);
    expect(allPremium.formattedTotal).toBe('₹10,994+');

    // No services = ₹0
    const empty = computeEstimate({});
    expect(empty.items).toHaveLength(0);
    expect(empty.total).toBe(0);
    expect(empty.hasVariablePlus).toBe(false);
    expect(empty.formattedTotal).toBe('₹0');
  });

  it('handles adding, changing tiers, and removing n8n Workflow Automation consistently', () => {
    const state: Partial<Record<ServiceId, PackageTierIndex>> = {};
    state.automations = 0;
    expect(computeEstimate(state).formattedTotal).toBe('₹399');

    state.portfolio = 1;
    expect(computeEstimate(state).formattedTotal).toBe('₹1,398');

    state.automations = 2;
    expect(computeEstimate(state).formattedTotal).toBe('₹3,498+');

    delete state.automations;
    expect(computeEstimate(state).formattedTotal).toBe('₹999');

    delete state.portfolio;
    expect(computeEstimate(state).formattedTotal).toBe('₹0');
  });

  it('rejects invalid internal package identifiers and negative/NaN amounts loudly', () => {
    expect(() => computeEstimate({ automations: 3 as unknown as PackageTierIndex })).toThrow(
      RangeError,
    );
    expect(() => computeEstimate({ resume: -1 as unknown as PackageTierIndex })).toThrow(
      RangeError,
    );
    expect(() => computeEstimate({ website: Number.NaN as unknown as PackageTierIndex })).toThrow(
      RangeError,
    );
    expect(() =>
      computeEstimate({ unknownService: 0 } as unknown as Partial<Record<ServiceId, PackageTierIndex>>),
    ).toThrow(RangeError);
    expect(() => formatINR(-5)).toThrow(RangeError);
    expect(() => formatINR(Number.NaN)).toThrow(RangeError);
  });

  it('formats breakdown text with n8n tier labels, optional requirements, and reference', () => {
    const estimate = computeEstimate({
      automations: 1,
      posters: 2,
    });
    const text = buildBreakdownText(estimate, 'Sync Google Form to Notion', 'https://example.com');

    expect(text).toContain('n8n Workflow Automation — Pro — Smart Flow: ₹999+');
    expect(text).toContain('Posters / Banners — Premium: ₹499');
    expect(text).toContain('Estimated total: ₹1,498+');
    expect(text).toContain('Requirements: Sync Google Form to Notion');
    expect(text).toContain('Reference: https://example.com');
  });
});
