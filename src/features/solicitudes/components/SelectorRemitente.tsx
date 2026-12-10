import { Label } from "@/components/ui/label";
import type { Ocupante } from "@/features/departamento/types";

type SelectorRemitenteProps = {
  id: string;
  ocupantes: Ocupante[];
  valor: string;
  onCambiar: (personaId: string) => void;
  error?: string;
};

/** Quién firma el mensaje: solo ocupantes vigentes del departamento (la cuenta es compartida, D-025). */
export function SelectorRemitente({ id, ocupantes, valor, onCambiar, error }: SelectorRemitenteProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>Firma como</Label>
      <select
        id={id}
        value={valor}
        disabled={ocupantes.length === 0}
        aria-invalid={!!error}
        onChange={(e) => onCambiar(e.target.value)}
        className="flex h-10 w-full min-w-0 rounded-lg border border-[#c3c6d6] bg-white px-3 text-sm text-[#0b1c30] outline-none focus:border-[#0052cc] focus:ring-2 focus:ring-[#0052cc]/20 disabled:opacity-50"
      >
        {ocupantes.length === 0 && <option value="">Sin personas registradas</option>}
        {ocupantes.map((o) => (
          <option key={o.id} value={o.id}>
            {o.nombre} ({o.tipos.join(", ")})
          </option>
        ))}
      </select>
      {error && <p className="text-[13px] text-error-600">{error}</p>}
    </div>
  );
}
