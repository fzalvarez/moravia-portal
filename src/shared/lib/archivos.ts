/** Tipos admitidos (D-044): el backend verifica el contenido real de cada archivo. */
export const TIPOS_ARCHIVO = "application/pdf,image/jpeg,image/png";
export const TAMANO_MAX_ARCHIVO = 10 * 1024 * 1024;

/** Primer problema de los archivos elegidos, o null. La validación definitiva es del backend. */
export function errorArchivos(archivos: File[], maximo: number, permitidos?: readonly string[]): string | null {
  if (archivos.length > maximo) return `Puede adjuntar hasta ${maximo} archivos.`;
  if (archivos.some((a) => a.size > TAMANO_MAX_ARCHIVO)) return "Algún archivo supera los 10 MB.";
  if (permitidos && archivos.some((a) => !permitidos.includes(a.type))) return "Algún archivo no es de un tipo admitido.";
  return null;
}
