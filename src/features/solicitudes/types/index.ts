// Contrato de la API (moravia-backend: solicitudes/schemas.py, spec 009).

export interface AdjuntoApi {
  id: string;
  nombre_archivo: string;
  tipo_contenido: string;
  tamano: number;
}

export interface MensajeApi {
  id: string;
  /** "departamento" o "administracion". */
  autor: string;
  remitente_nombre: string | null;
  cuerpo: string;
  creado_en: string;
  adjuntos: AdjuntoApi[];
}

export interface SolicitudResumenApi {
  id: string;
  codigo: string;
  categoria: string;
  asunto: string;
  estado: string;
  departamento_codigo: string | null;
  creada_en: string;
  ultima_actividad_en: string;
  /** Para la cuenta de departamento: hay mensajes de la administración sin leer. */
  pendiente_lectura: boolean;
}

export interface SolicitudDetalleApi extends SolicitudResumenApi {
  descripcion: string;
  mensajes: MensajeApi[];
  cerrada_por: string | null;
  cerrada_en: string | null;
  advertencias: { codigo: string; solicitudes: string[] }[];
}

export interface ResumenSolicitudesApi {
  abiertas: number;
  pendientes_lectura: number;
}

export const CATEGORIAS = [
  { valor: "reclamo", etiqueta: "Reclamo" },
  { valor: "solicitud", etiqueta: "Solicitud" },
  { valor: "incidencia", etiqueta: "Incidencia" },
  { valor: "consulta", etiqueta: "Consulta" },
  { valor: "sugerencia", etiqueta: "Sugerencia" },
] as const;

export type Categoria = (typeof CATEGORIAS)[number]["valor"];

const ETIQUETAS_ESTADO: Record<string, string> = {
  recibida: "Recibida",
  en_atencion: "En atención",
  respondida: "Respondida",
  cerrada: "Cerrada",
};

export const etiquetaCategoria = (valor: string) => CATEGORIAS.find((c) => c.valor === valor)?.etiqueta ?? valor;
export const etiquetaEstado = (valor: string) => ETIQUETAS_ESTADO[valor] ?? valor;

/** Límite de adjuntos por mensaje (valor por defecto). La cuenta de departamento no puede leer la configuración. */
export const MAX_ADJUNTOS = 3;

export const MAX_ASUNTO = 150;
export const MAX_TEXTO = 2000;
