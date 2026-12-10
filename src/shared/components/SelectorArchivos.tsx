import { useRef } from "react";
import { FileIcon, UploadIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TIPOS_ARCHIVO, errorArchivos } from "@/shared/lib/archivos";

type SelectorArchivosProps = {
  archivos: File[];
  onCambiar: (archivos: File[]) => void;
  maximo: number;
  disabled?: boolean;
  /** Tipos MIME admitidos. Por defecto, los adjuntos de solicitudes (PDF, JPEG y PNG). */
  tipos?: readonly string[];
  /** Texto de ayuda. Por defecto, el de los adjuntos de solicitudes. */
  ayuda?: string;
};

/** Adjuntos de un mensaje: PDF, JPEG o PNG, hasta 10 MB cada uno. */
export function SelectorArchivos({ archivos, onCambiar, maximo, disabled, tipos, ayuda }: SelectorArchivosProps) {
  const input = useRef<HTMLInputElement>(null);
  const error = errorArchivos(archivos, maximo, tipos);

  const agregar = (lista: FileList | null) => {
    if (!lista) return;
    onCambiar([...archivos, ...Array.from(lista)]);
    if (input.current) input.current.value = "";
  };

  return (
    <div className="space-y-2">
      {archivos.map((a, i) => (
        <div key={`${a.name}-${i}`} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm">
          <FileIcon className="size-4 shrink-0 text-gray-400" />
          <span className="min-w-0 flex-1 truncate">{a.name}</span>
          <button
            type="button"
            aria-label={`Quitar ${a.name}`}
            onClick={() => onCambiar(archivos.filter((_, j) => j !== i))}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <XIcon className="size-3.5" />
          </button>
        </div>
      ))}
      <input
        ref={input}
        type="file"
        multiple
        accept={tipos ? tipos.join(",") : TIPOS_ARCHIVO}
        className="hidden"
        onChange={(e) => agregar(e.target.files)}
      />
      <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => input.current?.click()}>
        <UploadIcon className="size-4" />
        Adjuntar archivo
      </Button>
      <p className="text-[12px] text-gray-500">
        {ayuda ?? `PDF, JPEG o PNG, hasta 10 MB cada uno. Máximo ${maximo} por mensaje.`}
      </p>
      {error && <p className="text-[13px] text-error-600">{error}</p>}
    </div>
  );
}
