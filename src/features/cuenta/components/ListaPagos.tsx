import { useCarga } from "@/shared/hooks/useCarga";
import { Cargando, ErrorCarga, Vacio } from "@/shared/components/Estado";
import { Importe } from "@/shared/components/Importe";
import { fechaLima } from "@/features/avisos/utils/fecha";
import { formatFecha } from "@/shared/lib/formato";
import { getPagos } from "../services/cargos.service";

export function ListaPagos({ departamentoId }: { departamentoId: string }) {
  const { datos, cargando, error, recargar } = useCarga(() => getPagos(departamentoId), [departamentoId]);

  if (cargando && !datos) return <Cargando />;
  if (error || !datos) return <ErrorCarga mensaje={error ?? "Sin datos."} onReintentar={recargar} />;
  if (datos.length === 0) {
    return <Vacio titulo="Todavía no hay pagos registrados" detalle="Los pagos los registra la administración." />;
  }

  return (
    <>
      <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-theme-xs">
        {datos.map((p) => {
          const registrado = fechaLima(p.creado_en);
          return (
            <li key={p.id} className="px-4 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-gray-900">
                  Pago del {formatFecha(p.fecha)}
                  {p.anulado && (
                    <span className="ml-2 rounded-full bg-error-50 px-2 py-0.5 text-xs text-error-700">Anulado</span>
                  )}
                </p>
                <Importe valor={p.importe} className={p.anulado ? "text-sm text-gray-400 line-through" : "text-sm font-semibold"} />
              </div>
              {p.referencia && <p className="mt-1 break-words text-[13px] text-gray-600">Referencia: {p.referencia}</p>}
              {p.anulado && p.motivo_anulacion && (
                <p className="mt-1 break-words text-[13px] text-error-700">Motivo de la anulación: {p.motivo_anulacion}</p>
              )}
              {registrado !== formatFecha(p.fecha) && <p className="mt-1 text-xs text-gray-500">Registrado el {registrado}</p>}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 px-1 text-xs leading-relaxed text-gray-500">
        Los pagos los registra la administración. Si pagó y aún no aparece, comuníquese con ella.
      </p>
    </>
  );
}
