import type { AreaApi, ReservaApi } from "../types";

// Lima no tiene horario de verano (D-059): el desfase es fijo y se escribe en la fecha.
const ZONA = "-05:00";

/** Hoy en Lima, «YYYY-MM-DD». */
export function hoyLima(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** «HH:MM» a partir de «HH:MM:SS». */
export const horaCorta = (hora: string) => hora.slice(0, 5);

/** Día de la semana como lo guarda la API: 0 = lunes. */
export function diaSemana(fecha: string): number {
  return (new Date(`${fecha}T12:00:00${ZONA}`).getDay() + 6) % 7;
}

/** «miércoles 16 de diciembre». */
export function fechaLarga(fecha: string): string {
  return new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", weekday: "long", day: "numeric", month: "long" }).format(
    new Date(`${fecha}T12:00:00${ZONA}`)
  );
}

/** Instante de inicio de la reserva en Lima. */
export const inicioReserva = (r: Pick<ReservaApi, "fecha" | "hora_inicio">) => new Date(`${r.fecha}T${horaCorta(r.hora_inicio)}:00${ZONA}`);

/** Último instante en que el departamento puede cancelar: inicio menos el plazo del área. */
export function limiteCancelacion(r: Pick<ReservaApi, "fecha" | "hora_inicio">, area: Pick<AreaApi, "plazo_cancelacion_horas">): Date {
  return new Date(inicioReserva(r).getTime() - area.plazo_cancelacion_horas * 3_600_000);
}

/** Cómo se muestra un instante en Lima: «16/12/2026, 09:30». */
export function fechaHoraCorta(instante: Date): string {
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(instante);
}
