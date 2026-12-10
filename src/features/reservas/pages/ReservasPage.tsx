import { Link } from "react-router-dom";
import { ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Cargando, ErrorCarga, Vacio } from "@/shared/components/Estado";
import { useCarga } from "@/shared/hooks/useCarga";
import type { ServiceResponse } from "@/shared/types/service.types";
import { getAreas, getReservas } from "../services/reservas.service";
import { ESTADO_OPERATIVO_TEXTO, etiquetaReserva, type AreaApi, type ReservaApi } from "../types";
import { fechaLarga, horaCorta } from "../utils/fecha";

type Pantalla = { reservas: ReservaApi[]; areas: AreaApi[] };

async function cargarPantalla(): Promise<ServiceResponse<Pantalla>> {
  const [reservas, areas] = await Promise.all([getReservas(), getAreas()]);
  if (!reservas.success || !reservas.data) return { success: false, error: reservas.error };
  if (!areas.success || !areas.data) return { success: false, error: areas.error };
  return { success: true, data: { reservas: reservas.data, areas: areas.data } };
}

/** Áreas comunes del departamento y sus reservas (D-095, D-103). */
export default function ReservasPage() {
  const { datos, cargando, error, recargar } = useCarga(cargarPantalla, []);

  if (cargando && !datos) return <Cargando />;
  if (error || !datos) return <ErrorCarga mensaje={error ?? "Sin datos."} onReintentar={recargar} />;

  const { reservas, areas } = datos;
  const nombreArea = (id: string) => areas.find((a) => a.id === id)?.nombre ?? "Área común";

  return (
    <>
      <h1 className="mb-1 text-lg font-semibold text-gray-900">Reservas</h1>
      <p className="mb-4 text-sm text-gray-500">Áreas comunes de su condominio y sus reservas.</p>

      <Seccion titulo="Mis reservas">
        {reservas.length === 0 ? (
          <li className="px-4 py-4 text-sm text-gray-500">Aún no tiene reservas.</li>
        ) : (
          reservas.map((r) => {
            const estado = etiquetaReserva(r.estado);
            return (
              <li key={r.id}>
                <Link to={`/reservas/${r.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50">
                  <span aria-hidden className={cn("size-2 shrink-0 rounded-full", r.notificacion_pendiente ? "bg-[#0052cc]" : "bg-transparent")} />
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate text-sm", r.notificacion_pendiente ? "font-semibold text-gray-900" : "text-gray-800")}>{nombreArea(r.area_id)}</p>
                    <p className="text-xs text-gray-500 capitalize">
                      {fechaLarga(r.fecha)} · {horaCorta(r.hora_inicio)}–{horaCorta(r.hora_fin)}
                    </p>
                    <span className={cn("mt-1 inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold", estado.clase)}>{estado.texto}</span>
                  </div>
                  <ChevronRightIcon className="size-4 shrink-0 text-gray-400" />
                </Link>
              </li>
            );
          })
        )}
      </Seccion>

      <Seccion titulo="Áreas comunes">
        {areas.length === 0 && <Vacio titulo="No hay áreas comunes registradas" />}
        {areas.map((a) => (
          <li key={a.id}>
            <Link to={`/reservas/area/${a.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">{a.nombre}</p>
                <p className="text-xs text-gray-500">
                  {a.ubicacion}
                  {a.requiere_reserva ? "" : " · Libre acceso"}
                  {ESTADO_OPERATIVO_TEXTO[a.estado_operativo] ? ` · ${ESTADO_OPERATIVO_TEXTO[a.estado_operativo]}` : ""}
                </p>
              </div>
              <ChevronRightIcon className="size-4 shrink-0 text-gray-400" />
            </Link>
          </li>
        ))}
      </Seccion>
    </>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{titulo}</h2>
      <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-theme-xs">{children}</ul>
    </section>
  );
}
