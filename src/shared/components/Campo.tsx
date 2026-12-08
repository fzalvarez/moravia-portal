import { Label } from "@/components/ui/label";

/** Etiqueta, control y mensaje de error de un campo de formulario. */
export function Campo({ id, etiqueta, error, children }: { id: string; etiqueta: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{etiqueta}</Label>
      {children}
      {error && <p className="text-[13px] text-error-600">{error}</p>}
    </div>
  );
}
