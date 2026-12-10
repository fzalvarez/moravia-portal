import api from "@/shared/lib/axios";
import { pedir } from "@/shared/lib/pedir";
import type { AreaApi, DisponibilidadApi, FotoAreaApi, ReservaApi, ResumenReservasApi } from "../types";

export const getAreas = () => pedir(async () => (await api.get<AreaApi[]>("/areas-comunes")).data, "No se pudieron cargar las áreas comunes.");

export const getArea = (id: string) =>
  pedir(async () => (await api.get<AreaApi>(`/areas-comunes/${id}`)).data, "No se pudo cargar el área común.");

export const getDisponibilidad = (areaId: string, fecha: string) =>
  pedir(
    async () => (await api.get<DisponibilidadApi>(`/areas-comunes/${areaId}/disponibilidad`, { params: { fecha } })).data,
    "No se pudo consultar la disponibilidad."
  );

export const getReservas = () => pedir(async () => (await api.get<ReservaApi[]>("/reservas")).data, "No se pudieron cargar las reservas.");

export const getReserva = (id: string) => pedir(async () => (await api.get<ReservaApi>(`/reservas/${id}`)).data, "No se pudo cargar la reserva.");

export const getResumenReservas = () =>
  pedir(async () => (await api.get<ResumenReservasApi>("/reservas/resumen")).data, "No se pudo consultar las reservas.");

export type NuevaReserva = {
  area_id: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  personas: number;
  persona_id: string;
  clave_idempotencia: string;
};

/** Alta con clave de idempotencia: repetir el mismo envío devuelve la reserva ya creada. */
export const crearReserva = (d: NuevaReserva) =>
  pedir(async () => (await api.post<ReservaApi>("/reservas", d)).data, "No se pudo registrar la reserva.");

/** Cancelación por el departamento. La API la rechaza después del plazo del área. */
export const cancelarReserva = (id: string) =>
  pedir(async () => (await api.post<ReservaApi>(`/reservas/${id}/cancelar`, {})).data, "No se pudo cancelar la reserva.");

/** Marca como vista una notificación de la administración. Repetirlo no cambia nada. */
export const marcarReservaVista = (id: string) =>
  pedir(async () => (await api.post<ReservaApi>(`/reservas/${id}/visto`)).data, "No se pudo marcar la reserva como vista.");

/** Descarga con el token de la sesión y abre la fotografía en otra pestaña. */
export const descargarFotoArea = (f: FotoAreaApi) =>
  pedir(async () => {
    const { data } = await api.get<Blob>(`/areas-comunes/fotos/${f.id}/contenido`, { responseType: "blob" });
    const url = URL.createObjectURL(new Blob([data], { type: f.tipo }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.target = "_blank";
    enlace.rel = "noopener";
    enlace.download = f.nombre_archivo;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }, "No se pudo abrir la fotografía.");
