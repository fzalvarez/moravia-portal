import api from "@/shared/lib/axios";
import { getApiErrorCode } from "@/shared/lib/http-error";
import { pedir } from "@/shared/lib/pedir";
import type { DepartamentoApi } from "@/features/cuenta/services/getDepartamento.service";
import type { AnexoApi, EstructuraApi, Ocupante, PersonaApi, TipoVinculo, VinculoApi } from "../types";

/** La estructura puede no estar configurada todavía (404): no es un error. */
const getEstructura = async (): Promise<EstructuraApi | null> => {
  try {
    return (await api.get<EstructuraApi>("/estructura")).data;
  } catch (error) {
    if (getApiErrorCode(error) === "NOT_FOUND") return null;
    throw error;
  }
};

export const getPropiedad = (departamentoId: string) =>
  pedir(async () => {
    const [departamento, anexos, estructura] = await Promise.all([
      api.get<DepartamentoApi>(`/departamentos/${departamentoId}`),
      api.get<AnexoApi[]>(`/departamentos/${departamentoId}/anexos`),
      getEstructura(),
    ]);
    return { departamento: departamento.data, anexos: anexos.data, estructura };
  }, "No se pudo cargar la información del departamento.");

const ORDEN: TipoVinculo[] = ["propietario", "residente", "inquilino"];

/** Una fila por persona, aunque tenga varios vínculos vigentes. */
export const getOcupantes = (departamentoId: string) =>
  pedir(async (): Promise<Ocupante[]> => {
    const [vinculos, personas] = await Promise.all([
      api.get<VinculoApi[]>(`/departamentos/${departamentoId}/vinculos`, { params: { vigentes: true } }),
      api.get<{ items: PersonaApi[] }>("/personas", { params: { limit: 200 } }),
    ]);
    return personas.data.items
      .map((p) => {
        const propios = vinculos.data.filter((v) => v.persona_id === p.id);
        return {
          id: p.id,
          nombre: `${p.nombres} ${p.apellidos}`,
          tipos: ORDEN.filter((t) => propios.some((v) => v.tipo === t)),
          principal: propios.some((v) => v.es_principal),
        };
      })
      .filter((o) => o.tipos.length > 0)
      .sort((a, b) => ORDEN.indexOf(a.tipos[0]) - ORDEN.indexOf(b.tipos[0]) || Number(b.principal) - Number(a.principal));
  }, "No se pudo cargar a las personas del departamento.");
