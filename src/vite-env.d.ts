/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** Origen de la API de la instancia en producción. Vacío en desarrollo. */
  readonly VITE_API_URL?: string;
}
