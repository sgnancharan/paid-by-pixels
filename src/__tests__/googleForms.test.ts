import { describe, expect, it } from 'vitest';
import { getGoogleFormConfig, normalizeEntryId, type GoogleFormConfig } from '../lib/env';
import {
  buildGoogleFormUrl,
  isGoogleFormConfigured,
  MAX_GOOGLE_FORM_URL_LENGTH,
} from '../lib/googleForms';
import { computeEstimate } from '../lib/pricing';

const LIVE_SUPPLIED_CONFIG: GoogleFormConfig = getGoogleFormConfig({
  VITE_GOOGLE_FORM_URL:
    'https://docs.google.com/forms/d/e/1FAIpQLSf1C2Vt8oOKsFsHEQmstfQdpnkzy8ZfInUnfzHuC5jnbH9nrw/viewform',
  VITE_GOOGLE_FORM_ENTRY_SERVICES: '391604362',
  VITE_GOOGLE_FORM_ENTRY_PACKAGES: '8439334',
  VITE_GOOGLE_FORM_ENTRY_ESTIMATE: '1053263855',
  VITE_GOOGLE_FORM_ENTRY_REQUIREMENTS: '212864597',
  VITE_GOOGLE_FORM_ENTRY_REFERENCE: '514419625',
});

const MERGED_REFERENCE_CONFIG: GoogleFormConfig = getGoogleFormConfig({
  VITE_GOOGLE_FORM_URL:
    'https://docs.google.com/forms/d/e/1FAIpQLSf1C2Vt8oOKsFsHEQmstfQdpnkzy8ZfInUnfzHuC5jnbH9nrw/viewform',
  VITE_GOOGLE_FORM_ENTRY_SERVICES: '391604362',
  VITE_GOOGLE_FORM_ENTRY_PACKAGES: '8439334',
  VITE_GOOGLE_FORM_ENTRY_ESTIMATE: '1053263855',
  VITE_GOOGLE_FORM_ENTRY_REQUIREMENTS: '212864597',
  VITE_GOOGLE_FORM_ENTRY_REFERENCE: '',
});

const UNCONFIGURED_FORM: GoogleFormConfig = getGoogleFormConfig({});

describe('Google Forms Integration, Security & Phase 2.1 Mapping', () => {
  it('normalizes both bare digits and entry.<digits> without duplicate prefixes', () => {
    expect(normalizeEntryId('391604362')).toBe('entry.391604362');
    expect(normalizeEntryId('entry.514419625')).toBe('entry.514419625');
    expect(normalizeEntryId('  ')).toBe('');
    expect(normalizeEntryId('entry.')).toBeNull();
    expect(normalizeEntryId('entry.123abc')).toBeNull();
    expect(normalizeEntryId('entry.entry.123')).toBeNull();
  });

  it('maps automations to exact checkbox label "Automations" and populates dedicated Reference Links field without duplicating', () => {
    const estimate = computeEstimate({ portfolio: 1, automations: 1 });
    const result = buildGoogleFormUrl({
      config: LIVE_SUPPLIED_CONFIG,
      estimate,
      requirements: 'Automate intake webhook to CRM',
      reference: 'https://example.com/workflow-inspo',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      const url = new URL(result.href);
      expect(url.searchParams.getAll('entry.391604362')).toEqual([
        'Portfolio Building',
        'Automations',
      ]);
      expect(url.searchParams.getAll('entry.391604362')).not.toContain(
        'n8n Workflow Automation',
      );
      expect(url.searchParams.get('entry.8439334')).toBe(
        'Portfolio Building — Pro (₹999)\nn8n Workflow Automation — Pro — Smart Flow (₹999+)',
      );
      expect(url.searchParams.get('entry.1053263855')).toBe('1998');
      expect(url.searchParams.get('entry.514419625')).toBe(
        'https://example.com/workflow-inspo',
      );

      const req = url.searchParams.get('entry.212864597') ?? '';
      expect(req).toContain('Project Requirements:\nAutomate intake webhook to CRM');
      expect(req).toContain(
        'This estimate includes a starting-price package. Final pricing is subject to project scope and team confirmation.',
      );
      expect(req).not.toContain('Reference Links:');
      expect(req).not.toContain('https://example.com/workflow-inspo');
    }
  });

  it('merges reference links into Custom Requirements when separate reference entry is unset', () => {
    const estimate = computeEstimate({ portfolio: 1, resume: 0 });
    const result = buildGoogleFormUrl({
      config: MERGED_REFERENCE_CONFIG,
      estimate,
      requirements: 'TEST_REQUIREMENTS',
      reference: 'https://example.com/inspo',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      const url = new URL(result.href);
      expect(url.searchParams.get('entry.1053263855')).toBe('1148');
      const req = url.searchParams.get('entry.212864597') ?? '';
      expect(req).toContain('Project Requirements:\nTEST_REQUIREMENTS');
      expect(req).toContain('Reference Links:\nhttps://example.com/inspo');
    }
  });

  it('supports all six services simultaneously without pre-filling customer PII fields', () => {
    const estimate = computeEstimate({
      portfolio: 1,
      resume: 1,
      website: 1,
      advertisements: 1,
      posters: 1,
      automations: 1,
    });
    const result = buildGoogleFormUrl({
      config: LIVE_SUPPLIED_CONFIG,
      estimate,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      const url = new URL(result.href);
      expect(url.searchParams.getAll('entry.391604362')).toEqual([
        'Portfolio Building',
        'Resume Building',
        'Website Building',
        'Advertisements',
        'Posters / Banners',
        'Automations',
      ]);
      expect(url.searchParams.get('entry.1053263855')).toBe('6044');
      expect(url.searchParams.has('entry.1524516962')).toBe(false);
      expect(url.searchParams.has('entry.705078255')).toBe(false);
      expect(url.searchParams.has('entry.2078091196')).toBe(false);
      expect(url.searchParams.has('entry.153864624')).toBe(false);
    }
  });

  it('omits empty optional fields cleanly', () => {
    const estimate = computeEstimate({ posters: 0 });
    const result = buildGoogleFormUrl({
      config: LIVE_SUPPLIED_CONFIG,
      estimate,
      requirements: '   ',
      reference: '   ',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      const url = new URL(result.href);
      expect(url.searchParams.has('entry.212864597')).toBe(false);
      expect(url.searchParams.has('entry.514419625')).toBe(false);
    }
  });

  it('encodes unicode and special characters safely via URLSearchParams', () => {
    const estimate = computeEstimate({ advertisements: 0 });
    const result = buildGoogleFormUrl({
      config: LIVE_SUPPLIED_CONFIG,
      estimate,
      requirements: 'Café launch & "50% off" banner — ₹199?',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      const parsed = new URL(result.href);
      expect(parsed.searchParams.get('entry.212864597')).toContain(
        'Café launch & "50% off" banner — ₹199?',
      );
    }
  });

  it('strips pre-existing query parameters and fragments from configured responder URL', () => {
    const configWithExtraQuery: GoogleFormConfig = {
      ...LIVE_SUPPLIED_CONFIG,
      url: 'https://docs.google.com/forms/d/e/1FAIpQLSf1C2Vt8oOKsFsHEQmstfQdpnkzy8ZfInUnfzHuC5jnbH9nrw/viewform?usp=pp_url&entry.1524516962=LeakedName#top',
    };

    const result = buildGoogleFormUrl({
      config: configWithExtraQuery,
      estimate: computeEstimate({ resume: 0 }),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      const url = new URL(result.href);
      expect(url.hash).toBe('');
      expect(url.searchParams.has('usp')).toBe(false);
      expect(url.searchParams.has('entry.1524516962')).toBe(false);
    }
  });

  it('rejects insecure protocols, shortener redirects, lookalike hostnames, bad paths, ports, and embedded credentials', () => {
    const estimate = computeEstimate({ resume: 0 });
    const badUrls = [
      'http://docs.google.com/forms/d/e/abc123/viewform',
      'https://forms.gle/G7JhQyz82kdM8vCg7',
      'javascript:alert(1)',
      'https://evil.com/forms/d/e/abc123/viewform',
      'https://docs.google.com.evil.com/forms/d/e/abc123/viewform',
      'https://accounts.google.com/forms/d/e/abc123/viewform',
      'https://docs.google.com/spreadsheets/d/abc123/edit',
      'https://user:pass@docs.google.com/forms/d/e/abc123/viewform',
      'https://docs.google.com:8443/forms/d/e/abc123/viewform',
    ];

    for (const url of badUrls) {
      const res = buildGoogleFormUrl({
        config: { ...LIVE_SUPPLIED_CONFIG, url },
        estimate,
      });
      expect(res.ok, `Expected rejection for ${url}`).toBe(false);
      if (!res.ok) {
        expect(res.reason).toBe('invalid-url');
      }
    }
  });

  it('rejects malformed or duplicate entry IDs and handles url-too-long without truncation', () => {
    const estimate = computeEstimate({ resume: 0 });

    const malformed = buildGoogleFormUrl({
      config: {
        ...LIVE_SUPPLIED_CONFIG,
        entries: { ...LIVE_SUPPLIED_CONFIG.entries, services: 'entry.bad_id' },
      },
      estimate,
    });
    expect(malformed.ok).toBe(false);
    if (!malformed.ok) expect(malformed.reason).toBe('invalid-entries');

    const duplicated = buildGoogleFormUrl({
      config: {
        ...LIVE_SUPPLIED_CONFIG,
        entries: {
          ...LIVE_SUPPLIED_CONFIG.entries,
          reference: LIVE_SUPPLIED_CONFIG.entries.requirements,
        },
      },
      estimate,
    });
    expect(duplicated.ok).toBe(false);
    if (!duplicated.ok) expect(duplicated.reason).toBe('invalid-entries');

    expect(isGoogleFormConfigured(UNCONFIGURED_FORM)).toBe(false);

    const hugeRequirements = 'Detailed n8n workflow scope item. '.repeat(100);
    const tooLong = buildGoogleFormUrl({
      config: LIVE_SUPPLIED_CONFIG,
      estimate: computeEstimate({ automations: 2 }),
      requirements: hugeRequirements,
    });
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) {
      expect(tooLong.reason).toBe('url-too-long');
      expect(tooLong.fallbackFormHref).toBe(LIVE_SUPPLIED_CONFIG.url);
      expect(tooLong.copyText).toContain(hugeRequirements.trim());
      expect(MAX_GOOGLE_FORM_URL_LENGTH).toBe(2048);
    }
  });
});
