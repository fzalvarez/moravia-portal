// Contrato de la API (moravia-backend: areas_comunes/schemas.py y reservas/schemas.py, spec 011).

export interface HorarioApi {
  /** 0 = lunes, 6 = domingo. */
  dia_semana: number;
  /** «HH:MM:SS» en la respuesta. */
  hora_inicio: string;
  hora_fin: string;
}

export interface FotoAreaApi {
  id: string;
  nombre_archivo: string;
  tipo: string;
  orden: number;
}

export interface AreaApi {
  id: string;
  nombre: string;
  descripcion: string | null;
  ubicacion: string;
  capacidad: number;
  alcance: "condominio" | "torre";
  torre_id: string | null;
  estado_operativo: "activa" | "en_mantenimiento" | "fuera_de_servicio" | string;
  requiere_reserva: boolean;
  aprobacion: "automatica" | "manual" | string;
  plazo_cancelacion_horas: number;
  duracion_min_minutos: number;
  duracion_max_minutos: number;
  condiciones_uso: string | null;
  horario: HorarioApi[];
  fotos: FotoAreaApi[];
}

export interface FranjaApi {
  inicio: string;
  fin: string;
  /** libre, ocupada, bloqueada o no_disponible. */
  estado: string;
}

export interface DisponibilidadApi {
  area_id: string;
  fecha: string;
  franjas: FranjaApi[];
}

export interface ReservaApi {
  id: string;
  area_id: string;
  departamento_id: string;
  persona_id: string;
  /** «YYYY-MM-DD». */
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  personas: number;
  /** Estado vigente: pendiente, confirmada, rechazada, cancelada, completada o vencida. */
  estado: string;
  estado_guardado: string;
  cancelada_por: "departamento" | "administracion" | null;
  motivo: string | null;
  en_nombre_de: boolean;
  /** Hay un cambio de la administración que el departamento aún no ha visto. */
  notificacion_pendiente: boolean;
  creada_en: string;
  resuelta_en: string | null;
}

export interface ResumenReservasApi {
  avisos_pendientes: number;
}

const ESTADOS: Record<string, { texto: string; clase: string }> = {
  pendiente: { texto: "Pendiente de aprobación", clase: "bg-warning-50 text-warning-900 border-warning-200" },
  confirmada: { texto: "Confirmada", clase: "bg-success-50 text-success-700 border-success-200" },
  rechazada: { texto: "Rechazada", clase: "bg-error-50 text-error-700 border-error-200" },
  cancelada: { texto: "Cancelada", clase: "bg-gray-100 text-gray-600 border-gray-200" },
  completada: { texto: "Completada", clase: "bg-gray-100 text-gray-600 border-gray-200" },
  vencida: { texto: "Vencida", clase: "bg-gray-100 text-gray-600 border-gray-200" },
};

export const etiquetaReserva = (estado: string) => ESTADOS[estado] ?? { texto: estado, clase: "bg-gray-100 text-gray-600 border-gray-200" };

/** Reserva que el departamento aún puede cancelar por sí mismo (antes del plazo, según la API). */
export const reservaVigente = (estado: string) => estado === "pendiente" || estado === "confirmada";

export const ESTADO_OPERATIVO_TEXTO: Record<string, string> = {
  en_mantenimiento: "En mantenimiento",
  fuera_de_servicio: "Fuera de servicio",
};

export const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;
