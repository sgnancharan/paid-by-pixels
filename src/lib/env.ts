export interface GoogleFormConfig {
  readonly url: string;
  readonly entries: {
    readonly services: string;
    readonly packages: string;
    readonly estimate: string;
    readonly requirements: string;
    readonly reference: string;
  };
}

/**
 * Normalizes a Google Forms entry ID so both `391604362` and `entry.391604362`
 * become `entry.391604362`. Returns `''` for empty values and `null` for invalid ones.
 */
export function normalizeEntryId(raw: string | undefined): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';

  const stripped = trimmed.startsWith('entry.') ? trimmed.slice('entry.'.length) : trimmed;
  if (!/^\d+$/.test(stripped)) {
    return null;
  }

  return `entry.${stripped}`;
}

export function getGoogleFormConfig(
  env: Record<string, string | undefined> = import.meta.env as unknown as Record<
    string,
    string | undefined
  >,
): GoogleFormConfig {
  const normalizeOrRaw = (val: string | undefined) => {
    const normalized = normalizeEntryId(val);
    return normalized === null ? (val ?? '').trim() : normalized;
  };

  return {
    url: (env.VITE_GOOGLE_FORM_URL ?? '').trim(),
    entries: {
      services: normalizeOrRaw(env.VITE_GOOGLE_FORM_ENTRY_SERVICES),
      packages: normalizeOrRaw(env.VITE_GOOGLE_FORM_ENTRY_PACKAGES),
      estimate: normalizeOrRaw(env.VITE_GOOGLE_FORM_ENTRY_ESTIMATE),
      requirements: normalizeOrRaw(env.VITE_GOOGLE_FORM_ENTRY_REQUIREMENTS),
      reference: normalizeOrRaw(env.VITE_GOOGLE_FORM_ENTRY_REFERENCE),
    },
  };
}
