import { create } from "zustand";
import { getResumenReservas } from "../services/reservas.service";

interface ReservasState {
  /** Reservas con un cambio de la administración que el departamento aún no ha visto. */
  pendientes: number;
  /** Vuelve a contarlas (al entrar, al abrir una y al reservar o cancelar). */
  actualizar: () => Promise<void>;
}

export const useReservasStore = create<ReservasState>()((set) => ({
  pendientes: 0,
  actualizar: async () => {
    const r = await getResumenReservas();
    if (r.success && r.data) set({ pendientes: r.data.avisos_pendientes ?? 0 });
  },
}));
