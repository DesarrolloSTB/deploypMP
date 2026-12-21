/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_HOST_PLATFORM?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
