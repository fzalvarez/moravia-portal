import { useCarga } from "@/shared/hooks/useCarga";
import { Cargando, ErrorCarga } from "@/shared/components/Estado";
import { Tarjeta } from "@/shared/components/Tarjeta";
import { getOcupantes } from "../services/departamento.service";
import type { TipoVinculo } from "../types";

const NOMBRE_VINCULO: Record<TipoVinculo, string> = {
  propietario: "Propietario",
  residente: "Residente",
  inquilino: "Inquilino",
};

export function Ocupantes({ departamentoId }: { departamentoId: string }) {
  const { datos, cargando, error, recargar } = useCarga(() => getOcupantes(departamentoId), [departamentoId]);

  const contenido = () => {
    if (cargando && !datos) return <Cargando compacto />;
    if (error || !datos) return <ErrorCarga compacto mensaje={error ?? "Sin datos."} onReintentar={recargar} />;
    if (datos.length === 0) return <p className="text-sm text-gray-600">No hay personas registradas en este departamento.</p>;
    return (
      <ul className="divide-y divide-gray-100">
        {datos.map((o) => (
          <li key={o.id} className="py-2.5">
            <p className="break-words text-sm font-medium text-gray-900">{o.nombre}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-gray-500">
              {o.tipos.map((t) => NOMBRE_VINCULO[t]).join(" y ")}
              {o.principal && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-800">
                  Ocupante principal
                </span>
              )}
            </p>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Tarjeta titulo="Personas del departamento">
      {contenido()}
      <p className="mt-3 text-xs leading-relaxed text-gray-500">
        Si falta alguien o algún dato no es correcto, avise a la administración.
      </p>
    </Tarjeta>
  );
}
