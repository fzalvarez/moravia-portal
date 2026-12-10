import { cn } from "@/lib/utils";
import { etiquetaEstado } from "../types";

const ESTILO: Record<string, string> = {
  recibida: "bg-[#eff4ff] text-[#0052cc]",
  en_atencion: "bg-warning-50 text-warning-800",
  respondida: "bg-success-50 text-success-700",
  cerrada: "bg-gray-100 text-gray-600",
};

/** Estado de la solicitud como etiqueta de color. */
export function EstadoSolicitud({ estado }: { estado: string }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold", ESTILO[estado] ?? ESTILO.cerrada)}>
      {etiquetaEstado(estado)}
    </span>
  );
}
