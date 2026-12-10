import api from "@/shared/lib/axios";
import { pedir } from "@/shared/lib/pedir";
import type {
  AdjuntoApi,
  ParametrosSolicitudesApi,
  ResumenSolicitudesApi,
  SolicitudDetalleApi,
  SolicitudResumenApi,
  MensajeApi,
} from "../types";

export const getSolicitudes = () =>
  pedir(async () => (await api.get<SolicitudResumenApi[]>("/solicitudes")).data, "No se pudieron cargar las solicitudes.");

export const getSolicitud = (id: string) =>
  pedir(async () => (await api.get<SolicitudDetalleApi>(`/solicitudes/${id}`)).data, "No se pudo cargar la solicitud.");

/** Parámetros vigentes para el residente (TD-030): solo el límite de adjuntos por mensaje. */
export const getParametrosSolicitudes = () =>
  pedir(async () => (await api.get<ParametrosSolicitudesApi>("/solicitudes/parametros")).data, "No se pudo consultar el límite de adjuntos.");

export const getResumenSolicitudes = () =>
  pedir(async () => (await api.get<ResumenSolicitudesApi>("/solicitudes/resumen")).data, "No se pudo consultar las solicitudes.");

export type NuevaSolicitud = {
  categoria: string;
  asunto: string;
  descripcion: string;
  remitente_persona_id: string;
  clave_idempotencia: string;
  archivos: File[];
};

/** Alta con clave de idempotencia: un reintento del mismo envío no crea otra solicitud (D-043). */
export const crearSolicitud = (d: NuevaSolicitud) =>
  pedir(async () => {
    const form = new FormData();
    form.append("categoria", d.categoria);
    form.append("asunto", d.asunto);
    form.append("descripcion", d.descripcion);
    form.append("remitente_persona_id", d.remitente_persona_id);
    form.append("clave_idempotencia", d.clave_idempotencia);
    d.archivos.forEach((archivo) => form.append("archivos", archivo));
    return (await api.post<SolicitudDetalleApi>("/solicitudes", form)).data;
  }, "No se pudo enviar la solicitud.");

export type NuevoMensaje = {
  cuerpo: string;
  remitente_persona_id: string;
  clave_idempotencia: string;
  archivos: File[];
};

export const responderSolicitud = (id: string, d: NuevoMensaje) =>
  pedir(async () => {
    const form = new FormData();
    form.append("cuerpo", d.cuerpo);
    form.append("remitente_persona_id", d.remitente_persona_id);
    form.append("clave_idempotencia", d.clave_idempotencia);
    d.archivos.forEach((archivo) => form.append("archivos", archivo));
    return (await api.post<MensajeApi>(`/solicitudes/${id}/mensajes`, form)).data;
  }, "No se pudo enviar la respuesta.");

/** Marca como leídos los mensajes de la administración. Repetirlo no cambia nada. */
export const marcarLeida = (id: string) =>
  pedir(async () => (await api.post<SolicitudDetalleApi>(`/solicitudes/${id}/leido`)).data, "No se pudo marcar la solicitud como leída.");

export const cerrarSolicitud = (id: string) =>
  pedir(async () => (await api.post<SolicitudDetalleApi>(`/solicitudes/${id}/cerrar`)).data, "No se pudo cerrar la solicitud.");

/** Descarga con el token de la sesión y abre el archivo en otra pestaña. */
export const descargarAdjunto = (a: AdjuntoApi) =>
  pedir(async () => {
    const { data } = await api.get<Blob>(`/solicitudes/adjuntos/${a.id}/contenido`, { responseType: "blob" });
    const url = URL.createObjectURL(new Blob([data], { type: a.tipo_contenido }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.target = "_blank";
    enlace.rel = "noopener";
    enlace.download = a.nombre_archivo;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }, "No se pudo descargar el archivo.");
