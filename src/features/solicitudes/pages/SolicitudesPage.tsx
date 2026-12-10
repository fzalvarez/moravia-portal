import { Link } from "react-router-dom";
import { ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCarga } from "@/shared/hooks/useCarga";
import { Cargando, ErrorCarga, Vacio } from "@/shared/components/Estado";
import { getSolicitudes } from "../services/solicitudes.service";
import { EstadoSolicitud } from "../components/EstadoSolicitud";
import { etiquetaCategoria } from "../types";
import { fechaHoraLima } from "../utils/fecha";

export default function SolicitudesPage() {
  const { datos, cargando, error, recargar } = useCarga(getSolicitudes, []);

  if (cargando && !datos) return <Cargando />;
  if (error || !datos) return <ErrorCarga mensaje={error ?? "Sin datos."} onReintentar={recargar} />;

  return (
    <>
      <div className="mb-1 flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold text-gray-900">Solicitudes</h1>
        <Button asChild size="sm">
          <Link to="/solicitudes/nueva">Nueva solicitud</Link>
        </Button>
      </div>
      <p className="mb-4 text-sm text-gray-500">Reclamos, solicitudes y consultas a la administración.</p>
      {datos.length === 0 ? (
        <Vacio titulo="Todavía no tiene solicitudes" detalle="Cuando envíe una, la verá aquí con su estado." />
      ) : (
        <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-theme-xs">
          {datos.map((s) => (
            <li key={s.id}>
              <Link to={`/solicitudes/${s.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50">
                <span aria-hidden className={cn("size-2 shrink-0 rounded-full", s.pendiente_lectura ? "bg-[#0052cc]" : "bg-transparent")} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
                    <span className="font-mono font-semibold text-gray-700">{s.codigo}</span>
                    <span>{etiquetaCategoria(s.categoria)}</span>
                    {s.pendiente_lectura && <span className="font-semibold text-[#0052cc]">Nuevo mensaje</span>}
                  </p>
                  <p className={cn("truncate text-sm", s.pendiente_lectura ? "font-semibold text-gray-900" : "text-gray-700")}>{s.asunto}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <EstadoSolicitud estado={s.estado} />
                    <span>{fechaHoraLima(s.ultima_actividad_en)}</span>
                  </p>
                </div>
                <ChevronRightIcon className="size-4 shrink-0 text-gray-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
