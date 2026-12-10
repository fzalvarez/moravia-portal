import { FileIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { descargarAdjunto } from "../services/solicitudes.service";
import type { MensajeApi } from "../types";
import { fechaHoraLima } from "../utils/fecha";

const kb = (n: number) => (n < 1024 * 1024 ? `${Math.ceil(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

/** Mensajes en orden cronológico. El primero es la descripción de la solicitud. */
export function Hilo({ mensajes }: { mensajes: MensajeApi[] }) {
  return (
    <ol className="space-y-3">
      {mensajes.map((m) => {
        const administracion = m.autor === "administracion";
        return (
          <li
            key={m.id}
            className={cn("space-y-2 rounded-xl border p-4", administracion ? "border-[#0052cc]/20 bg-[#eff4ff]/60" : "border-gray-100 bg-white")}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
              <span className="font-semibold text-gray-800">{administracion ? "Administración" : (m.remitente_nombre ?? "Departamento")}</span>
              <time dateTime={m.creado_en}>{fechaHoraLima(m.creado_en)}</time>
            </div>
            <p className="whitespace-pre-line break-words text-sm leading-relaxed text-gray-700">{m.cuerpo}</p>
            {m.adjuntos.length > 0 && (
              <ul className="space-y-1.5">
                {m.adjuntos.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await descargarAdjunto(a);
                        if (!r.success) toast.error(r.error ?? "No se pudo descargar el archivo.");
                      }}
                      className="flex w-full min-w-0 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-left text-sm hover:border-[#0052cc]"
                    >
                      <FileIcon className="size-4 shrink-0 text-gray-400" />
                      <span className="min-w-0 flex-1 truncate font-medium text-[#0052cc]">{a.nombre_archivo}</span>
                      <span className="shrink-0 whitespace-nowrap text-xs text-gray-400">{kb(a.tamano)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}
