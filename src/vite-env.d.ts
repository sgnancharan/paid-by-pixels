/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_FORM_URL?: string;
  readonly VITE_GOOGLE_FORM_ENTRY_SERVICES?: string;
  readonly VITE_GOOGLE_FORM_ENTRY_PACKAGES?: string;
  readonly VITE_GOOGLE_FORM_ENTRY_ESTIMATE?: string;
  readonly VITE_GOOGLE_FORM_ENTRY_REQUIREMENTS?: string;
  readonly VITE_GOOGLE_FORM_ENTRY_REFERENCE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
