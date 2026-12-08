import { useCarga } from "@/shared/hooks/useCarga";
import { Cargando, ErrorCarga } from "@/shared/components/Estado";
import { Tarjeta } from "@/shared/components/Tarjeta";
import { formatImporte } from "@/shared/lib/formato";
import { getPoliticaMulta } from "../services/cargos.service";
import type { PoliticaMultaApi } from "../types";

// Los días y el importe vienen de la API. Las condiciones son las reglas fijas
// del sistema (moravia-backend, D-055 y D-056).
function Regla({ politica }: { politica: PoliticaMultaApi }) {
  const gracia = politica.dias_gracia === 1 ? "1 día" : `${politica.dias_gracia} días`;
  return (
    <>
      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-gray-50 p-3">
          <dt className="text-xs text-gray-500">Importe de la multa</dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums text-gray-900">{formatImporte(politica.importe)}</dd>
        </div>
        <div className="rounded-xl bg-gray-50 p-3">
          <dt className="text-xs text-gray-500">Plazo de gracia</dt>
          <dd className="mt-0.5 text-lg font-semibold text-gray-900">{politica.dias_gracia === 0 ? "Sin plazo" : gracia}</dd>
        </div>
      </dl>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-gray-600">
        <li>
          Corresponde si queda deuda vencida después de la fecha límite de pago
          {politica.dias_gracia > 0 && " y del plazo de gracia"}.
        </li>
        <li>Como máximo una por cada mes de atraso, mientras la deuda vencida no se pague.</li>
        <li>Es un importe fijo: no genera intereses ni multas sobre multas.</li>
      </ul>
    </>
  );
}

export function PoliticaMultas() {
  const { datos, cargando, error, recargar } = useCarga(getPoliticaMulta, []);

  return (
    <Tarjeta titulo="Cómo se aplican las multas">
      {cargando && !datos ? (
        <Cargando compacto />
      ) : error || !datos ? (
        <ErrorCarga compacto mensaje={error ?? "Sin datos."} onReintentar={recargar} />
      ) : !datos.politica ? (
        <p className="text-sm text-gray-600">La administración todavía no ha definido una política de multas.</p>
      ) : !datos.politica.activa ? (
        <p className="text-sm text-gray-600">Actualmente no se aplican multas por atraso.</p>
      ) : (
        <Regla politica={datos.politica} />
      )}
    </Tarjeta>
  );
}
