import { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { BellIcon, FileTextIcon, HomeIcon, MoreHorizontalIcon, WalletIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useAvisosStore } from "@/features/avisos/store/avisos.store";
import { useComunicadosStore } from "@/features/comunicados/store/comunicados.store";
import { useReservasStore } from "@/features/reservas/store/reservas.store";
import { getDepartamento } from "@/features/cuenta/services/getDepartamento.service";
import { useSolicitudesStore } from "@/features/solicitudes/store/solicitudes.store";
import { useCarga } from "@/shared/hooks/useCarga";

// Barra inferior: cinco entradas fijas (D-085). Lo demás vive en «Más».
const SECCIONES = [
  { to: "/", etiqueta: "Inicio", icono: HomeIcon, fin: true },
  { to: "/liquidaciones", etiqueta: "Cuotas", icono: FileTextIcon, fin: false },
  { to: "/pagos", etiqueta: "Pagos", icono: WalletIcon, fin: false },
  { to: "/avisos", etiqueta: "Avisos", icono: BellIcon, fin: false },
  { to: "/mas", etiqueta: "Más", icono: MoreHorizontalIcon, fin: false },
];

// Secciones que se abren desde «Más»: mantienen esa entrada marcada.
const RUTAS_DE_MAS = ["/mas", "/solicitudes", "/comunicados", "/reservas", "/mi-departamento"];

const enSeccion = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

export default function PortalLayout() {
  const { pathname } = useLocation();
  const usuario = useAuthStore((s) => s.usuario);
  const noLeidos = useAvisosStore((s) => s.noLeidos);
  const actualizarAvisos = useAvisosStore((s) => s.actualizar);
  const pendientesSolicitudes = useSolicitudesStore((s) => s.pendientes);
  const actualizarSolicitudes = useSolicitudesStore((s) => s.actualizar);
  const nuevosComunicados = useComunicadosStore((s) => s.nuevos);
  const actualizarComunicados = useComunicadosStore((s) => s.actualizar);
  const pendientesReservas = useReservasStore((s) => s.pendientes);
  const actualizarReservas = useReservasStore((s) => s.actualizar);
  const departamentoId = usuario?.departamento_id ?? "";
  const { datos: departamento } = useCarga(() => getDepartamento(departamentoId), [departamentoId]);

  useEffect(() => {
    actualizarAvisos();
    actualizarSolicitudes();
    actualizarComunicados();
    actualizarReservas();
  }, [actualizarAvisos, actualizarSolicitudes, actualizarComunicados, actualizarReservas]);

  // D-094: el indicador de «Más» suma las solicitudes con mensajes nuevos, los comunicados nuevos
  // y las reservas con un cambio de la administración sin ver (spec 011, D-102).
  const pendientesMas = pendientesSolicitudes + nuevosComunicados + pendientesReservas;

  const masActivo = RUTAS_DE_MAS.some((base) => enSeccion(pathname, base));

  return (
    <div className="min-h-dvh bg-[#f8f9fe] pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-100 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-2xl items-center px-4">
          <div className="leading-tight">
            <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">Moravia</p>
            <p className="text-sm font-semibold text-gray-900">
              {departamento ? `Departamento ${departamento.codigo}` : usuario?.nombre_usuario}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-5">
        <Outlet />
      </main>

      <nav
        aria-label="Secciones"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-gray-100 bg-white pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto grid max-w-2xl grid-cols-5">
          {SECCIONES.map(({ to, etiqueta, icono: Icono, fin }) => {
            const marcado = to === "/mas" ? masActivo : undefined;
            return (
              <li key={to}>
                <NavLink
                  to={to}
                  end={fin}
                  className={({ isActive }) =>
                    cn(
                      "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium",
                      isActive || marcado ? "text-[#0052cc]" : "text-gray-500"
                    )
                  }
                >
                  <Icono className="size-5" />
                  <span className="max-w-full truncate">{etiqueta}</span>
                  {to === "/avisos" && noLeidos > 0 && (
                    <span
                      aria-label={`${noLeidos} sin leer`}
                      className="absolute top-2 left-1/2 ml-2 min-w-4 rounded-full bg-error-500 px-1 text-center text-[10px] leading-4 text-white"
                    >
                      {noLeidos}
                    </span>
                  )}
                  {to === "/mas" && pendientesMas > 0 && (
                    <span
                      aria-label={`${pendientesMas} pendientes en Más`}
                      className="absolute top-2 left-1/2 ml-2 min-w-4 rounded-full bg-error-500 px-1 text-center text-[10px] leading-4 text-white"
                    >
                      {pendientesMas}
                    </span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
