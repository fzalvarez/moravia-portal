import api from "@/shared/lib/axios";
import { pedir } from "@/shared/lib/pedir";
import type {
  ComunicadoDetalleApi,
  ComunicadoResumenApi,
  FotoApi,
  ParametrosComunicadosApi,
  ResumenComunicadosApi,
} from "../types";

export const getComunicados = () =>
  pedir(async () => (await api.get<ComunicadoResumenApi[]>("/comunicados")).data, "No se pudieron cargar los comunicados.");

export const getComunicado = (id: string) =>
  pedir(async () => (await api.get<ComunicadoDetalleApi>(`/comunicados/${id}`)).data, "No se pudo cargar el comunicado.");

/** Lo que el portal necesita para publicar y explicar bloqueos (no incluye los límites de moderación). */
export const getParametrosComunicados = () =>
  pedir(
    async () => (await api.get<ParametrosComunicadosApi>("/comunicados/parametros")).data,
    "No se pudo consultar la publicación de comunicados."
  );

export const getResumenComunicados = () =>
  pedir(async () => (await api.get<ResumenComunicadosApi>("/comunicados/resumen")).data, "No se pudo consultar los comunicados.");

export type NuevoComunicado = {
  asunto: string;
  cuerpo: string;
  remitente_persona_id: string;
  clave_idempotencia: string;
  fotos: File[];
};

/** Publicación con clave de idempotencia: un reintento del mismo envío no crea otro comunicado. */
export const publicarComunicado = (d: NuevoComunicado) =>
  pedir(async () => {
    const form = new FormData();
    form.append("asunto", d.asunto);
    form.append("cuerpo", d.cuerpo);
    form.append("remitente_persona_id", d.remitente_persona_id);
    form.append("clave_idempotencia", d.clave_idempotencia);
    d.fotos.forEach((foto) => form.append("fotos", foto));
    return (await api.post<ComunicadoDetalleApi>("/comunicados", form)).data;
  }, "No se pudo publicar el comunicado.");

/** Marca como leído para este departamento. Repetirlo no cambia nada. */
export const marcarComunicadoLeido = (id: string) =>
  pedir(async () => (await api.post<ComunicadoDetalleApi>(`/comunicados/${id}/leido`)).data, "No se pudo marcar el comunicado como leído.");

/** Retiro por el autor (sin motivo). */
export const retirarComunicado = (id: string) =>
  pedir(async () => (await api.post<ComunicadoDetalleApi>(`/comunicados/${id}/retirar`)).data, "No se pudo retirar el comunicado.");

/** Descarga con el token de la sesión y abre la fotografía en otra pestaña. */
export const descargarFoto = (f: FotoApi) =>
  pedir(async () => {
    const { data } = await api.get<Blob>(`/comunicados/fotos/${f.id}/contenido`, { responseType: "blob" });
    const url = URL.createObjectURL(new Blob([data], { type: f.tipo_contenido }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.target = "_blank";
    enlace.rel = "noopener";
    enlace.download = f.nombre_archivo;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }, "No se pudo abrir la fotografía.");
