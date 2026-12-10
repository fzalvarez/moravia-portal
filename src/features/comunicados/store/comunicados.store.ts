import { create } from "zustand";
import { getResumenComunicados } from "../services/comunicados.service";

interface ComunicadosState {
  /** Comunicados de la torre que este departamento aún no ha abierto. */
  nuevos: number;
  /** Vuelve a contarlos (al entrar, al abrir uno y al publicar). */
  actualizar: () => Promise<void>;
}

export const useComunicadosStore = create<ComunicadosState>()((set) => ({
  nuevos: 0,
  actualizar: async () => {
    const r = await getResumenComunicados();
    if (r.success && r.data) set({ nuevos: r.data.nuevos ?? 0 });
  },
}));
