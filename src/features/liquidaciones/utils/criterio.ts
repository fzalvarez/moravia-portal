import type { CalculoApi } from "../types";

// El backend solo entrega los datos del propio departamento (D-070): aquí se
// traducen a una explicación; no se calcula nada.

/** "4.200" → "4.2"; "5.0000" → "5". */
const numero = (valor: string) => (valor.includes(".") ? valor.replace(/\.?0+$/, "") : valor);

/** "2.5000" → "2.50"; "0.0350" → "0.035". */
const tarifa = (valor: string) => {
  const [entero, decimales = ""] = valor.split(".");
  return `S/ ${entero}.${decimales.replace(/0+$/, "").padEnd(2, "0")}`;
};

const BASES: Record<string, string> = {
  presupuestada: "el presupuesto del mes",
  gastos_reales: "los gastos del mes",
};

/** Explicación en una frase de por qué el concepto tiene ese importe. */
export function criterio(c: CalculoApi): string | null {
  const base = (c.base && BASES[c.base]) || "el total del concepto";
  switch (c.metodo) {
    case "homogeneo":
      return `Partes iguales entre los departamentos, según ${base}.`;
    case "porcentaje_individual":
      return c.porcentaje ? `Su participación: ${numero(c.porcentaje)} % de ${base}.` : null;
    case "por_tipo":
      return "Importe fijado para el tipo de su departamento.";
    case "importe_fijo":
      return "Importe fijo.";
    case "consumo_proporcional":
      return c.consumo ? `En proporción a su consumo (${numero(c.consumo)}), según ${base}.` : null;
    case "consumo_tarifa":
      return c.consumo && c.tarifa ? `Su consumo: ${numero(c.consumo)} × ${tarifa(c.tarifa)}.` : null;
    default:
      return null;
  }
}
