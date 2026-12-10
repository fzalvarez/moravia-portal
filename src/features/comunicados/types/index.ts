// Contrato de la API (moravia-backend: comunicados/schemas.py, spec 010).

export interface FotoApi {
  id: string;
  nombre_archivo: string;
  tipo_contenido: string;
  tamano: number;
}

export interface ComunicadoResumenApi {
  id: string;
  /** Nombre de la torre del autor. */
  torre: string | null;
  departamento_codigo: string;
  /** Nombre registrado del ocupante que firma; nunca datos de contacto. */
  remitente_nombre: string;
  asunto: string;
  /** "pendiente", "publicado", "rechazado" o "retirado". */
  estado: string;
  /** Publicado con la vigencia ya pasada. */
  vencido: boolean;
  publicado_en: string | null;
  vence_en: string | null;
  creado_en: string;
  /** Lo publicó este departamento. */
  propio: boolean;
  /** Lo ha abierto este departamento (solo para comunicados ajenos). */
  leido: boolean | null;
}

export interface ComunicadoDetalleApi extends ComunicadoResumenApi {
  cuerpo: string;
  fotos: FotoApi[];
  motivo_rechazo: string | null;
  /** «Administración» o «Departamento». */
  retirado_por: string | null;
  motivo_retiro: string | null;
}

export interface ParametrosComunicadosApi {
  max_fotos: number;
  requiere_aprobacion: boolean;
  vigencia_dias: number;
  puede_ver: boolean;
  puede_publicar: boolean;
  /** "sin_torre", "suspendida" o nulo. */
  motivo_bloqueo: string | null;
  /** Fecha de Lima (AAAA-MM-DD) hasta la que dura la suspensión; nula si es indefinida. */
  suspendida_hasta: string | null;
  motivo_suspension: string | null;
}

export interface ResumenComunicadosApi {
  nuevos: number | null;
}

export const MAX_ASUNTO_COMUNICADO = 150;
export const MAX_CUERPO_COMUNICADO = 2000;
/** Fotografías admitidas (la API verifica el contenido real). */
export const TIPOS_FOTO = ["image/jpeg", "image/png"] as const;

const ETIQUETA_ESTADO: Record<string, string> = {
  pendiente: "Pendiente de aprobación",
  rechazado: "Rechazado",
  retirado: "Retirado",
};

/** Estado tal como lo ve el departamento: un publicado con la vigencia pasada aparece como vencido. */
export function etiquetaEstado(c: Pick<ComunicadoResumenApi, "estado" | "vencido">): string {
  if (c.estado === "publicado") return c.vencido ? "Vencido" : "Publicado";
  return ETIQUETA_ESTADO[c.estado] ?? c.estado;
}

/** Día de calendario (AAAA-MM-DD) como DD/MM/AAAA. */
export function fechaDia(dia: string): string {
  const [anio, mes, d] = dia.split("-");
  return `${d}/${mes}/${anio}`;
}

/** Explicación del bloqueo para publicar (sin torre o suspendido), o null si puede publicar. */
export function mensajeBloqueo(p: ParametrosComunicadosApi): string | null {
  if (p.motivo_bloqueo === "sin_torre") {
    return "Su departamento no tiene torre asignada, así que no puede publicar ni ver comunicados. Consulte a la administración.";
  }
  if (p.motivo_bloqueo === "suspendida") {
    const hasta = p.suspendida_hasta ? ` hasta el ${fechaDia(p.suspendida_hasta)}` : " por el momento";
    const motivo = p.motivo_suspension ? `: ${p.motivo_suspension}.` : ".";
    return `No puede publicar comunicados${hasta}${motivo} Sus demás funciones siguen disponibles.`;
  }
  return null;
}
