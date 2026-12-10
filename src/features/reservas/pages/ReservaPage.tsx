import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeftIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { getOcupantes } from "@/features/departamento/services/departamento.service";
import { fechaHoraLima } from "@/features/solicitudes/utils/fecha";
import { Cargando, ErrorCarga } from "@/shared/components/Estado";
import { useCarga } from "@/shared/hooks/useCarga";
import { cancelarReserva, getArea, getReserva, marcarReservaVista } from "../services/reservas.service";
import { useReservasStore } from "../store/reservas.store";
import { etiquetaReserva, reservaVigente, type AreaApi, type ReservaApi } from "../types";
import { fechaHoraCorta, fechaLarga, horaCorta, limiteCancelacion } from "../utils/fecha";

/** Detalle de una reserva. Al abrirla con un cambio de la administración, se marca como vista (D-102). */
export default function ReservaPage() {
  const { id = "" } = useParams();
  const reserva = useCarga(() => getReserva(id), [id]);

  const volver = (
    <Link to="/reservas" className="mb-3 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
      <ChevronLeftIcon className="size-4" />
      Reservas
    </Link>
  );

  if (reserva.cargando && !reserva.datos) return <>{volver}<Cargando /></>;
  if (reserva.error || !reserva.datos) return <>{volver}<ErrorCarga mensaje={reserva.error ?? "Sin datos."} onReintentar={reserva.recargar} /></>;

  return (
    <>
      {volver}
      <Detalle reserva={reserva.datos} onCambio={reserva.recargar} />
    </>
  );
}

function Detalle({ reserva: r, onCambio }: { reserva: ReservaApi; onCambio: () => void }) {
  const departamentoId = useAuthStore((s) => s.usuario?.departamento_id) ?? "";
  const area = useCarga<AreaApi>(() => getArea(r.area_id), [r.area_id]);
  const ocupantes = useCarga(() => getOcupantes(departamentoId), [departamentoId]);
  const actualizarContador = useReservasStore((s) => s.actualizar);
  const [confirmando, setConfirmando] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const avisoPendiente = r.notificacion_pendiente;
  // Momento en que se abrió la pantalla: la API vuelve a validar el plazo al cancelar.
  const [abierta] = useState(() => Date.now());

  // Abrir una reserva con un aviso pendiente lo marca como visto; el contador de «Más» se recalcula.
  useEffect(() => {
    if (!avisoPendiente) return;
    marcarReservaVista(r.id).then((res) => {
      if (res.success) actualizarContador();
    });
  }, [r.id, avisoPendiente, actualizarContador]);

  const estado = etiquetaReserva(r.estado);
  const nombreSolicitante = ocupantes.datos?.find((o) => o.id === r.persona_id)?.nombre ?? "—";
  const limite = area.datos ? limiteCancelacion(r, area.datos) : null;
  const puedeCancelar = reservaVigente(r.estado) && limite !== null && limite.getTime() > abierta;

  const cancelar = async () => {
    setCancelando(true);
    const res = await cancelarReserva(r.id);
    setCancelando(false);
    if (!res.success) {
      toast.error(res.error ?? "No se pudo cancelar la reserva.");
      return;
    }
    setConfirmando(false);
    toast.success("Reserva cancelada.");
    onCambio();
    actualizarContador();
  };

  return (
    <>
      <h1 className="mb-1 text-lg font-semibold text-gray-900">{area.datos?.nombre ?? "Reserva"}</h1>
      <p className="mb-4 text-sm capitalize text-gray-500">
        {fechaLarga(r.fecha)} · {horaCorta(r.hora_inicio)}–{horaCorta(r.hora_fin)}
      </p>

      <span className={`inline-flex rounded-md border px-2 py-0.5 text-[12px] font-semibold ${estado.clase}`}>{estado.texto}</span>

      <dl className="mt-4 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white text-sm shadow-theme-xs">
        <Dato etiqueta="Personas" valor={String(r.personas)} />
        <Dato etiqueta="Solicita" valor={nombreSolicitante} />
        <Dato etiqueta="Registrada" valor={fechaHoraLima(r.creada_en)} />
        {r.en_nombre_de && <Dato etiqueta="Origen" valor="Registrada por la administración" />}
        {r.motivo && <Dato etiqueta="Motivo" valor={r.motivo} />}
        {r.cancelada_por && <Dato etiqueta="Cancelada por" valor={r.cancelada_por === "administracion" ? "Administración" : "Usted"} />}
      </dl>

      {reservaVigente(r.estado) && limite && (
        <div className="mt-4 rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-900">
          {puedeCancelar
            ? `Puede cancelar esta reserva hasta el ${fechaHoraCorta(limite)}.`
            : "El plazo para cancelar esta reserva ya venció. Para cambiarla, comuníquese con la administración."}
        </div>
      )}

      {puedeCancelar && (
        <div className="mt-4">
          {confirmando ? (
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmando(false)} disabled={cancelando}>
                Volver
              </Button>
              <Button className="flex-1" loading={cancelando} disabled={cancelando} onClick={cancelar}>
                Sí, cancelar
              </Button>
            </div>
          ) : (
            <Button variant="outline" className="w-full" onClick={() => setConfirmando(true)}>
              Cancelar reserva
            </Button>
          )}
        </div>
      )}
    </>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-3">
      <dt className="text-gray-500">{etiqueta}</dt>
      <dd className="text-right text-gray-900">{valor}</dd>
    </div>
  );
}
