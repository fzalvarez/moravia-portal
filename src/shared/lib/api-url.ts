// Origen de la API. Vacío en desarrollo: el proxy de Vite lleva /api y /health
// al backend. En producción, la API de la instancia, del mismo sitio que el
// portal (<slug>-api.odyssoft.com). Sin esquema se asume https.
const valor = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/$/, "");

export const API_URL = valor && !/^https?:\/\//.test(valor) ? `https://${valor}` : valor;
