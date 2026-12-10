import { Link } from "react-router-dom";
import { ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fechaHoraLima } from "@/features/solicitudes/utils/fecha";
import { Cargando, ErrorCarga, Vacio } from "@/shared/components/Estado";
import { useCarga } from "@/shared/hooks/useCarga";
import type { ServiceResponse } from "@/shared/types/service.types";
import { getComunicados, getParametrosComunicados } from "../services/comunicados.service";
import { etiquetaEstado, mensajeBloqueo, type ComunicadoResumenApi, type ParametrosComunicadosApi } from "../types";

type Pantalla = { parametros: ParametrosComunicadosApi; comunicados: ComunicadoResumenApi[] };

/** Parámetros primero: sin torre no hay lista que pedir (la API la rechaza con SIN_TORRE). */
async function cargarPantalla(): Promise<ServiceResponse<Pantalla>> {
  const p = await getParametrosComunicados();
  if (!p.success || !p.data) return { success: false, error: p.error };
  if (!p.data.puede_ver) return { success: true, data: { parametros: p.data, comunicados: [] } };
  const lista = await getComunicados();
  if (!lista.success || !lista.data) return { success: false, error: lista.error };
  return { success: true, data: { parametros: p.data, comunicados: lista.data } };
}

export default function ComunicadosPage() {
  const { datos, cargando, error, recargar } = useCarga(cargarPantalla, []);

  if (cargando && !datos) return <Cargando />;
  if (error || !datos) return <ErrorCarga mensaje={error ?? "Sin datos."} onReintentar={recargar} />;

  const { parametros, comunicados } = datos;
  const propios = comunicados.filter((c) => c.propio);
  const deLaTorre = comunicados.filter((c) => !c.propio);

  return (
    <>
      <div className="mb-1 flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold text-gray-900">Comunicados</h1>
        {parametros.puede_publicar && (
          <Button asChild size="sm">
            <Link to="/comunicados/nuevo">Nuevo comunicado</Link>
          </Button>
        )}
      </div>
      <p className="mb-4 text-sm text-gray-500">Publicaciones entre vecinos de su torre.</p>

      {mensajeBloqueo(parametros) && <Aviso>{mensajeBloqueo(parametros)}</Aviso>}

      {parametros.puede_ver && comunicados.length === 0 && (
        <Vacio titulo="No hay comunicados en su torre" detalle="Cuando un vecino publique uno, lo verá aquí." />
      )}

      {propios.length > 0 && (
        <Seccion titulo="Mis comunicados">
          {propios.map((c) => (
            <FilaComunicado key={c.id} c={c} />
          ))}
        </Seccion>
      )}

      {deLaTorre.length > 0 && (
        <Seccion titulo="De su torre">
          {deLaTorre.map((c) => (
            <FilaComunicado key={c.id} c={c} />
          ))}
        </Seccion>
      )}
    </>
  );
}

function Aviso({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-900">{children}</div>;
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{titulo}</h2>
      <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-theme-xs">{children}</ul>
    </section>
  );
}

function FilaComunicado({ c }: { c: ComunicadoResumenApi }) {
  const nuevo = !c.propio && c.leido === false;
  const fecha = c.publicado_en ?? c.creado_en;
  return (
    <li>
      <Link to={`/comunicados/${c.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50">
        <span aria-hidden className={cn("size-2 shrink-0 rounded-full", nuevo ? "bg-[#0052cc]" : "bg-transparent")} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
            <span className="font-mono font-semibold text-gray-700">{c.departamento_codigo}</span>
            {nuevo && <span className="font-semibold text-[#0052cc]">Nuevo</span>}
          </p>
          <p className={cn("truncate text-sm", nuevo ? "font-semibold text-gray-900" : "text-gray-700")}>{c.asunto}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
            <span className="font-medium text-gray-700">{etiquetaEstado(c)}</span>
            <span>{fechaHoraLima(fecha)}</span>
          </p>
        </div>
        <ChevronRightIcon className="size-4 shrink-0 text-gray-400" />
      </Link>
    </li>
  );
}
