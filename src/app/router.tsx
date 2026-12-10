import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedLayout } from "./layouts/ProtectedLayout";
import AuthLayout from "./layouts/AuthLayout";
import PortalLayout from "./layouts/PortalLayout";

// Cada pantalla en su propio archivo: el móvil descarga solo lo que abre.
const pagina = (cargar: () => Promise<{ default: React.ComponentType }>) => async () => ({
  Component: (await cargar()).default,
});

const cargando = <p className="p-6 text-center text-sm text-slate-500">Cargando…</p>;

export const router = createBrowserRouter([
  {
    path: "/",
    element: <ProtectedLayout />,
    // Se muestra mientras cargan las pantallas de la primera ruta; evita el aviso de React Router.
    hydrateFallbackElement: cargando,
    children: [
      {
        element: <PortalLayout />,
        children: [
          { index: true, lazy: pagina(() => import("@/features/cuenta/pages/InicioPage")) },
          { path: "liquidaciones", lazy: pagina(() => import("@/features/liquidaciones/pages/LiquidacionesPage")) },
          { path: "liquidaciones/:id", lazy: pagina(() => import("@/features/liquidaciones/pages/LiquidacionPage")) },
          { path: "pagos", lazy: pagina(() => import("@/features/cuenta/pages/PagosPage")) },
          // Dirección anterior: puede estar guardada como favorito.
          { path: "movimientos", element: <Navigate to="/pagos?ver=todo" replace /> },
          { path: "avisos", lazy: pagina(() => import("@/features/avisos/pages/AvisosPage")) },
          { path: "avisos/:id", lazy: pagina(() => import("@/features/avisos/pages/AvisoPage")) },
          { path: "solicitudes", lazy: pagina(() => import("@/features/solicitudes/pages/SolicitudesPage")) },
          { path: "solicitudes/nueva", lazy: pagina(() => import("@/features/solicitudes/pages/NuevaSolicitudPage")) },
          { path: "solicitudes/:id", lazy: pagina(() => import("@/features/solicitudes/pages/SolicitudPage")) },
          { path: "comunicados", lazy: pagina(() => import("@/features/comunicados/pages/ComunicadosPage")) },
          { path: "comunicados/nuevo", lazy: pagina(() => import("@/features/comunicados/pages/NuevoComunicadoPage")) },
          { path: "comunicados/:id", lazy: pagina(() => import("@/features/comunicados/pages/ComunicadoPage")) },
          { path: "reservas", lazy: pagina(() => import("@/features/reservas/pages/ReservasPage")) },
          { path: "reservas/area/:id", lazy: pagina(() => import("@/features/reservas/pages/AreaReservaPage")) },
          { path: "reservas/:id", lazy: pagina(() => import("@/features/reservas/pages/ReservaPage")) },
          { path: "mas", lazy: pagina(() => import("@/features/mas/pages/MasPage")) },
          { path: "mi-departamento", lazy: pagina(() => import("@/features/departamento/pages/MiDepartamentoPage")) },
        ],
      },
    ],
  },
  {
    element: <AuthLayout />,
    hydrateFallbackElement: cargando,
    children: [
      { path: "/login", lazy: pagina(() => import("@/features/auth/pages/SignInPage")) },
      { path: "/activar", lazy: pagina(() => import("@/features/auth/pages/ActivarPage")) },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
