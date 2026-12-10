import { create } from "zustand";
import { getResumenSolicitudes } from "../services/solicitudes.service";

interface SolicitudesState {
  /** Solicitudes con mensajes de la administración sin leer. */
  pendientes: number;
  /** Vuelve a contarlas (al entrar, al leer una y al responder). */
  actualizar: () => Promise<void>;
}

export const useSolicitudesStore = create<SolicitudesState>()((set) => ({
  pendientes: 0,
  actualizar: async () => {
    const r = await getResumenSolicitudes();
    if (r.success && r.data) set({ pendientes: r.data.pendientes_lectura });
  },
}));
