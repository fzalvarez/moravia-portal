// Igual que fechaLima (avisos): sin zona explícita, el instante es UTC.
const CON_ZONA = /(Z|[+-]\d{2}:?\d{2})$/;

/** Fecha y hora de un instante en la hora de Lima (D-059): "15/11/2026, 09:30". */
export function fechaHoraLima(instante: string): string {
  const iso = CON_ZONA.test(instante) ? instante : `${instante}Z`;
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
