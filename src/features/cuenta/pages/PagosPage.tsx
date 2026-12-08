import { useSearchParams } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { cn } from "@/lib/utils";
import { ListaMovimientos } from "../components/ListaMovimientos";
import { ListaPagos } from "../components/ListaPagos";
import { MultasYAjustes } from "../components/MultasYAjustes";

const VISTAS = [
  { clave: "pagos", etiqueta: "Mis pagos", Contenido: ListaPagos },
  { clave: "cargos", etiqueta: "Multas y ajustes", Contenido: MultasYAjustes },
  { clave: "todo", etiqueta: "Todo", Contenido: ListaMovimientos },
];

export default function PagosPage() {
  const departamentoId = useAuthStore((s) => s.usuario?.departamento_id) ?? "";
  // La vista va en la dirección: se conserva al recargar y se puede enlazar.
  const [parametros, setParametros] = useSearchParams();
  const vista = VISTAS.find((v) => v.clave === parametros.get("ver")) ?? VISTAS[0];

  return (
    <>
      <h1 className="mb-3 text-lg font-semibold text-gray-900">Pagos y cargos</h1>
      <div role="group" aria-label="Qué ver" className="mb-4 flex gap-1 rounded-xl bg-gray-100 p-1">
        {VISTAS.map((v) => (
          <button
            key={v.clave}
            type="button"
            aria-pressed={v === vista}
            onClick={() => setParametros({ ver: v.clave }, { replace: true })}
            className={cn(
              "h-11 flex-auto rounded-lg px-2 text-sm font-medium",
              v === vista ? "bg-white text-[#0052cc] shadow-theme-xs" : "text-gray-600"
            )}
          >
            {v.etiqueta}
          </button>
        ))}
      </div>
      <vista.Contenido departamentoId={departamentoId} />
    </>
  );
}
