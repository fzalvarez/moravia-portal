import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeftIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { getOcupantes } from "@/features/departamento/services/departamento.service";
import type { Ocupante } from "@/features/departamento/types";
import { Campo } from "@/shared/components/Campo";
import { Cargando, ErrorCarga } from "@/shared/components/Estado";
import { useCarga } from "@/shared/hooks/useCarga";
import { descargarFotoArea, crearReserva, getArea, getDisponibilidad } from "../services/reservas.service";
import { DIAS, type AreaApi, type FranjaApi } from "../types";
import { diaSemana, fechaHoraCorta, fechaLarga, hoyLima, horaCorta, limiteCancelacion } from "../utils/fecha";

const TEXTO_FRANJA: Record<string, string> = { libre: "Libre", ocupada: "Ocupada", bloqueada: "Bloqueada", no_disponible: "No disponible" };
const CLASE_FRANJA: Record<string, string> = {
  libre: "border-success-200 bg-success-50 text-success-700",
  ocupada: "border-error-200 bg-error-50 text-error-700",
  bloqueada: "border-warning-200 bg-warning-50 text-warning-900",
  no_disponible: "border-gray-200 bg-gray-100 text-gray-500",
};

const aMinutos = (t: string) => {
  const [h, m] = horaCorta(t).split(":").map(Number);
  return h * 60 + m;
};
const aHora = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** Detalle de un área común y reserva desde el portal. Muestra el plazo de cancelación antes de confirmar (D-100). */
export default function AreaReservaPage() {
  const { id = "" } = useParams();
  const area = useCarga(() => getArea(id), [id]);
  const [fecha, setFecha] = useState(hoyLima);

  if (area.cargando && !area.datos) return <Cargando />;
  if (area.error || !area.datos) return <ErrorCarga mensaje={area.error ?? "Sin datos."} onReintentar={area.recargar} />;

  const a = area.datos;
  return (
    <>
      <Link to="/reservas" className="mb-3 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
        <ChevronLeftIcon className="size-4" />
        Reservas
      </Link>
      <h1 className="mb-1 text-lg font-semibold text-gray-900">{a.nombre}</h1>
      <p className="mb-4 text-sm text-gray-500">
        {a.ubicacion} · Capacidad {a.capacidad} {a.capacidad === 1 ? "persona" : "personas"}
      </p>

      {a.descripcion && <p className="mb-4 text-sm text-gray-700">{a.descripcion}</p>}

      <Bloque titulo="Horario semanal">
        <ul className="divide-y divide-gray-100 text-sm">
          {DIAS.map((dia, i) => {
            const h = a.horario.find((x) => x.dia_semana === i);
            return (
              <li key={dia} className="flex justify-between px-4 py-2.5">
                <span className="text-gray-700">{dia}</span>
                <span className="text-gray-900">{h ? `${horaCorta(h.hora_inicio)} – ${horaCorta(h.hora_fin)}` : "Cerrado"}</span>
              </li>
            );
          })}
        </ul>
      </Bloque>

      {a.condiciones_uso && (
        <Bloque titulo="Condiciones de uso">
          <p className="whitespace-pre-line px-4 py-3 text-sm text-gray-700">{a.condiciones_uso}</p>
        </Bloque>
      )}

      {a.fotos.length > 0 && (
        <Bloque titulo="Fotografías">
          <ul className="divide-y divide-gray-100">
            {a.fotos.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  className="w-full px-4 py-2.5 text-left text-sm font-semibold text-[#0052cc]"
                  onClick={async () => {
                    const r = await descargarFotoArea(f);
                    if (!r.success) toast.error(r.error ?? "No se pudo abrir la fotografía.");
                  }}
                >
                  {f.nombre_archivo}
                </button>
              </li>
            ))}
          </ul>
        </Bloque>
      )}

      {!a.requiere_reserva && <Aviso>Esta área es de libre acceso: no necesita reserva. Consulte su horario y condiciones de uso.</Aviso>}
      {a.requiere_reserva && a.estado_operativo !== "activa" && (
        <Aviso>Esta área no admite reservas en este momento.</Aviso>
      )}

      {a.requiere_reserva && a.estado_operativo === "activa" && (
        <section className="mt-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Reservar</h2>
          <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-theme-xs">
            <Campo id="fecha" etiqueta="Fecha">
              <Input id="fecha" type="date" min={hoyLima()} value={fecha} onChange={(e) => {
                if (e.target.value) setFecha(e.target.value);
              }} />
            </Campo>
            <FormularioReserva key={fecha} area={a} fecha={fecha} />
          </div>
        </section>
      )}
    </>
  );
}

function FormularioReserva({ area, fecha }: { area: AreaApi; fecha: string }) {
  const navigate = useNavigate();
  const departamentoId = useAuthStore((s) => s.usuario?.departamento_id) ?? "";
  const ocupantes = useCarga(() => getOcupantes(departamentoId), [departamentoId]);
  const disponibilidad = useCarga(() => getDisponibilidad(area.id, fecha), [area.id, fecha]);
  const [clave] = useState(() => crypto.randomUUID());
  const [persona, setPersona] = useState("");
  const [inicio, setInicio] = useState("");
  const [fin, setFin] = useState("");
  const [personas, setPersonas] = useState("1");
  const [errores, setErrores] = useState<Partial<Record<"persona" | "inicio" | "fin" | "personas", string>>>({});
  const [enviando, setEnviando] = useState(false);

  const horarioDia = area.horario.find((h) => h.dia_semana === diaSemana(fecha));
  const inicioMin = inicio ? aMinutos(inicio) : null;

  // Inicios posibles: cada media hora del horario del día. Fines: respetan la duración mínima y máxima del área.
  const opcionesInicio: number[] = [];
  const opcionesFin: number[] = [];
  if (horarioDia) {
    for (let m = aMinutos(horarioDia.hora_inicio); m < aMinutos(horarioDia.hora_fin); m += 30) opcionesInicio.push(m);
    if (inicioMin !== null) {
      for (let m = inicioMin + area.duracion_min_minutos; m <= Math.min(inicioMin + area.duracion_max_minutos, aMinutos(horarioDia.hora_fin)); m += 30) {
        opcionesFin.push(m);
      }
    }
  }

  const limite = inicio && fin ? limiteCancelacion({ fecha, hora_inicio: inicio }, area) : null;
  const ocupantesVigentes: Ocupante[] = ocupantes.datos ?? [];
  const personaElegida = persona || (ocupantesVigentes[0]?.id ?? "");

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nuevos: typeof errores = {};
    if (!personaElegida) nuevos.persona = "Elija quién solicita la reserva.";
    if (!inicio) nuevos.inicio = "Elija la hora de inicio.";
    if (!fin) nuevos.fin = "Elija la hora de fin.";
    const n = Number(personas);
    if (!Number.isInteger(n) || n < 1 || n > area.capacidad) nuevos.personas = `Entre 1 y ${area.capacidad}.`;
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    setEnviando(true);
    const r = await crearReserva({
      area_id: area.id,
      fecha,
      hora_inicio: inicio,
      hora_fin: fin,
      personas: n,
      persona_id: personaElegida,
      clave_idempotencia: clave,
    });
    setEnviando(false);
    if (!r.success || !r.data) {
      toast.error(r.error ?? "No se pudo registrar la reserva.");
      return;
    }
    toast.success(
      r.data.estado === "pendiente" ? "Reserva enviada. La administración la aprobará." : "Reserva confirmada."
    );
    navigate(`/reservas/${r.data.id}`, { replace: true });
  };

  if (!horarioDia) {
    return <p className="text-sm text-gray-500">{area.nombre} no atiende el {fechaLarga(fecha)}. Elija otra fecha.</p>;
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      {disponibilidad.datos && disponibilidad.datos.franjas.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold text-gray-700">Disponibilidad</p>
          <div className="flex flex-wrap gap-1.5">
            {disponibilidad.datos.franjas.map((f: FranjaApi) => (
              <span
                key={f.inicio}
                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${CLASE_FRANJA[f.estado] ?? CLASE_FRANJA.no_disponible}`}
                title={TEXTO_FRANJA[f.estado] ?? f.estado}
              >
                {horaCorta(f.inicio)}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Campo id="inicio" etiqueta="Desde" error={errores.inicio}>
          <select
            id="inicio"
            value={inicio}
            aria-invalid={!!errores.inicio}
            onChange={(e) => {
              setInicio(e.target.value);
              setFin("");
            }}
            className="flex h-10 w-full rounded-lg border border-[#c3c6d6] bg-white px-3 text-sm text-[#0b1c30] outline-none focus:border-[#0052cc]"
          >
            <option value="">Seleccione</option>
            {opcionesInicio.map((m) => (
              <option key={m} value={aHora(m)}>
                {aHora(m)}
              </option>
            ))}
          </select>
        </Campo>
        <Campo id="fin" etiqueta="Hasta" error={errores.fin}>
          <select
            id="fin"
            value={fin}
            disabled={!inicio}
            aria-invalid={!!errores.fin}
            onChange={(e) => setFin(e.target.value)}
            className="flex h-10 w-full rounded-lg border border-[#c3c6d6] bg-white px-3 text-sm text-[#0b1c30] outline-none focus:border-[#0052cc] disabled:opacity-50"
          >
            <option value="">Seleccione</option>
            {opcionesFin.map((m) => (
              <option key={m} value={aHora(m)}>
                {aHora(m)}
              </option>
            ))}
          </select>
        </Campo>
      </div>
      <p className="-mt-2 text-[12px] text-gray-500">
        Duración entre {area.duracion_min_minutos} y {area.duracion_max_minutos} minutos.
      </p>

      <Campo id="personas" etiqueta="Personas" error={errores.personas}>
        <Input id="personas" type="number" min={1} max={area.capacidad} value={personas} aria-invalid={!!errores.personas} onChange={(e) => setPersonas(e.target.value)} />
      </Campo>

      <div className="space-y-1.5">
        <Label htmlFor="persona">Solicita</Label>
        <select
          id="persona"
          value={personaElegida}
          disabled={ocupantesVigentes.length === 0}
          aria-invalid={!!errores.persona}
          onChange={(e) => setPersona(e.target.value)}
          className="flex h-10 w-full rounded-lg border border-[#c3c6d6] bg-white px-3 text-sm text-[#0b1c30] outline-none focus:border-[#0052cc] disabled:opacity-50"
        >
          {ocupantesVigentes.length === 0 && <option value="">Sin personas registradas</option>}
          {ocupantesVigentes.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nombre} ({o.tipos.join(", ")})
            </option>
          ))}
        </select>
        {errores.persona && <p className="text-[13px] text-error-600">{errores.persona}</p>}
      </div>

      {area.aprobacion === "manual" && (
        <Aviso>La administración revisará la reserva antes de confirmarla.</Aviso>
      )}

      {limite && (
        <Aviso>
          Podrá cancelar esta reserva hasta el {fechaHoraCorta(limite)} ({area.plazo_cancelacion_horas} h antes del inicio). Después de ese plazo, solo la administración podrá cancelarla.
        </Aviso>
      )}

      <Button type="submit" className="w-full" loading={enviando} disabled={enviando || ocupantesVigentes.length === 0}>
        Reservar
      </Button>
    </form>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{titulo}</h2>
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-theme-xs">{children}</div>
    </section>
  );
}

function Aviso({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-900">{children}</div>;
}
