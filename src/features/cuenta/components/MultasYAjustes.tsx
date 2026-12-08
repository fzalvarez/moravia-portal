import { useCarga } from "@/shared/hooks/useCarga";
import { Cargando, ErrorCarga, Vacio } from "@/shared/components/Estado";
import { Importe } from "@/shared/components/Importe";
import { esImporteNegativo, formatFecha, formatImporte } from "@/shared/lib/formato";
import { getMultasYAjustes } from "../services/cargos.service";
import { PoliticaMultas } from "./PoliticaMultas";

function Historial({ departamentoId }: { departamentoId: string }) {
  const { datos, cargando, error, recargar } = useCarga(() => getMultasYAjustes(departamentoId), [departamentoId]);

  if (cargando && !datos) return <Cargando />;
  if (error || !datos) return <ErrorCarga mensaje={error ?? "Sin datos."} onReintentar={recargar} />;

  const cargos = [
    ...datos.multas.map((m) => ({
      id: m.id,
      fecha: m.fecha,
      importe: m.importe,
      titulo: "Multa por atraso",
      detalle: `Deuda vencida de ${formatImporte(m.deuda_vencida)} al ${formatFecha(m.vencimiento)}.`,
    })),
    ...datos.ajustes.map((a) => ({
      id: a.id,
      fecha: a.fecha,
      importe: a.importe,
      titulo: esImporteNegativo(a.importe) ? "Ajuste a su favor" : "Ajuste en su contra",
      detalle: a.motivo,
    })),
  ].sort((a, b) => b.fecha.localeCompare(a.fecha));

  if (cargos.length === 0) return <Vacio titulo="No tiene multas ni ajustes" />;

  return (
    <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-theme-xs">
      {cargos.map((c) => (
        <li key={c.id} className="px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-gray-900">{c.titulo}</p>
            <Importe valor={c.importe} className="text-sm font-semibold" />
          </div>
          <p className="mt-1 break-words text-[13px] text-gray-600">{c.detalle}</p>
          <p className="mt-1 text-xs text-gray-500">{formatFecha(c.fecha)}</p>
        </li>
      ))}
    </ul>
  );
}

export function MultasYAjustes({ departamentoId }: { departamentoId: string }) {
  return (
    <div className="space-y-4">
      <Historial departamentoId={departamentoId} />
      <PoliticaMultas />
    </div>
  );
}
