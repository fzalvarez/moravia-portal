import { Link } from "react-router-dom";
import { Building2Icon, CalendarDaysIcon, ChevronRightIcon, MegaphoneIcon, MessageSquareIcon, type LucideIcon } from "lucide-react";
import { useComunicadosStore } from "@/features/comunicados/store/comunicados.store";
import { useReservasStore } from "@/features/reservas/store/reservas.store";
import { useSolicitudesStore } from "@/features/solicitudes/store/solicitudes.store";

type Modulo = {
  to: string;
  titulo: string;
  descripcion: string;
  icono: LucideIcon;
  /** Mensajes nuevos de la sección, si los tiene. */
  pendientes?: number;
};

/**
 * Secciones secundarias del portal. La barra inferior tiene cinco entradas fijas:
 * un módulo nuevo se añade aquí, no a la barra (D-085).
 */
export default function MasPage() {
  const pendientesSolicitudes = useSolicitudesStore((s) => s.pendientes);
  const nuevosComunicados = useComunicadosStore((s) => s.nuevos);
  const pendientesReservas = useReservasStore((s) => s.pendientes);

  const modulos: Modulo[] = [
    {
      to: "/solicitudes",
      titulo: "Solicitudes",
      descripcion: "Reclamos y consultas a la administración",
      icono: MessageSquareIcon,
      pendientes: pendientesSolicitudes,
    },
    {
      to: "/comunicados",
      titulo: "Comunicados",
      descripcion: "Publicaciones entre vecinos de su torre",
      icono: MegaphoneIcon,
      pendientes: nuevosComunicados,
    },
    {
      to: "/reservas",
      titulo: "Reservas",
      descripcion: "Áreas comunes y sus reservas",
      icono: CalendarDaysIcon,
      pendientes: pendientesReservas,
    },
    { to: "/mi-departamento", titulo: "Mi depto", descripcion: "Propiedad, anexos y personas", icono: Building2Icon },
  ];

  return (
    <>
      <h1 className="mb-1 text-lg font-semibold text-gray-900">Más</h1>
      <p className="mb-4 text-sm text-gray-500">Otras secciones del portal.</p>
      <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-theme-xs">
        {modulos.map((m) => (
          <li key={m.to}>
            <Link to={m.to} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50">
              <m.icono className="size-5 shrink-0 text-[#0052cc]" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">{m.titulo}</p>
                <p className="text-xs text-gray-500">{m.descripcion}</p>
              </div>
              {!!m.pendientes && (
                <span
                  aria-label={`${m.pendientes} con mensajes nuevos`}
                  className="min-w-5 rounded-full bg-error-500 px-1.5 text-center text-[11px] leading-5 text-white"
                >
                  {m.pendientes}
                </span>
              )}
              <ChevronRightIcon className="size-4 shrink-0 text-gray-400" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
