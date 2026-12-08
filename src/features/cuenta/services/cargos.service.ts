import api from "@/shared/lib/axios";
import { getApiErrorCode } from "@/shared/lib/http-error";
import { pedir } from "@/shared/lib/pedir";
import type { AjusteApi, MultaApi, PagoApi, PoliticaMultaApi } from "../types";

export const getPagos = (departamentoId: string) =>
  pedir(async () => (await api.get<PagoApi[]>(`/departamentos/${departamentoId}/pagos`)).data, "No se pudieron cargar los pagos.");

export const getMultasYAjustes = (departamentoId: string) =>
  pedir(async () => {
    const [multas, ajustes] = await Promise.all([
      api.get<MultaApi[]>(`/departamentos/${departamentoId}/multas`),
      api.get<AjusteApi[]>(`/departamentos/${departamentoId}/ajustes`),
    ]);
    return { multas: multas.data, ajustes: ajustes.data };
  }, "No se pudieron cargar las multas y los ajustes.");

/** `politica` es null si la administración todavía no definió ninguna (404). */
export const getPoliticaMulta = () =>
  pedir(async () => {
    try {
      return { politica: (await api.get<PoliticaMultaApi>("/multas/politica")).data };
    } catch (error) {
      if (getApiErrorCode(error) === "NOT_FOUND") return { politica: null };
      throw error;
    }
  }, "No se pudo cargar la política de multas.");
