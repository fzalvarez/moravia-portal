import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeftIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { getOcupantes } from "@/features/departamento/services/departamento.service";
import { Cargando, ErrorCarga } from "@/shared/components/Estado";
import { SelectorArchivos } from "@/shared/components/SelectorArchivos";
import { Textarea } from "@/shared/components/Textarea";
import { errorArchivos } from "@/shared/lib/archivos";
import { useCarga } from "@/shared/hooks/useCarga";
import { EstadoSolicitud } from "../components/EstadoSolicitud";
import { Hilo } from "../components/Hilo";
import { SelectorRemitente } from "../components/SelectorRemitente";
import {
  cerrarSolicitud,
  getParametrosSolicitudes,
  getSolicitud,
  marcarLeida,
  responderSolicitud,
} from "../services/solicitudes.service";
import { useSolicitudesStore } from "../store/solicitudes.store";
import { etiquetaCategoria, MAX_TEXTO } from "../types";
import { fechaHoraLima } from "../utils/fecha";

/** Hilo de una solicitud: lectura, respuesta con remitente, y cierre con confirmación. */
export default function SolicitudPage() {
  const { id = "" } = useParams();
  const departamentoId = useAuthStore((s) => s.usuario?.departamento_id) ?? "";
  const actualizarContador = useSolicitudesStore((s) => s.actualizar);
  const { datos: solicitud, cargando, error, recargar } = useCarga(() => getSolicitud(id), [id]);
  const ocupantes = useCarga(() => getOcupantes(departamentoId), [departamentoId]);
  const parametros = useCarga(getParametrosSolicitudes, []);

  const [clave, setClave] = useState(() => crypto.randomUUID());
  // Por defecto, la primera persona vigente (el propietario, si lo hay).
  const [elegido, setElegido] = useState("");
  const remitente = elegido || (ocupantes.datos?.[0]?.id ?? "");
  const [cuerpo, setCuerpo] = useState("");
  const [archivos, setArchivos] = useState<File[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [errorRemitente, setErrorRemitente] = useState<string | undefined>();
  const [confirmandoCierre, setConfirmandoCierre] = useState(false);
  const [cerrando, setCerrando] = useState(false);

  // Abrirla la marca como leída para el departamento (el contador se actualiza después).
  useEffect(() => {
    if (solicitud?.pendiente_lectura) marcarLeida(solicitud.id).then(() => actualizarContador());
  }, [solicitud, actualizarContador]);

  const volver = (
    <Link to="/solicitudes" className="mb-3 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
      <ChevronLeftIcon className="size-4" />
      Solicitudes
    </Link>
  );

  if (cargando && !solicitud) return <>{volver}<Cargando /></>;
  if (error || !solicitud) return <>{volver}<ErrorCarga mensaje={error ?? "Sin datos."} onReintentar={recargar} /></>;

  const cerrada = solicitud.estado === "cerrada";
  const maximoAdjuntos = parametros.datos?.max_adjuntos_mensaje ?? 0;
  const adjuntosMal = errorArchivos(archivos, maximoAdjuntos);

  const responder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!remitente) {
      setErrorRemitente("Elija quién firma la respuesta.");
      return;
    }
    if (!cuerpo.trim()) {
      toast.error("Escriba la respuesta antes de enviarla.");
      return;
    }
    setErrorRemitente(undefined);
    setEnviando(true);
    const r = await responderSolicitud(solicitud.id, {
      cuerpo: cuerpo.trim(),
      remitente_persona_id: remitente,
      clave_idempotencia: clave,
      archivos,
    });
    setEnviando(false);
    if (!r.success) {
      toast.error(r.error ?? "No se pudo enviar la respuesta.");
      return;
    }
    // Nueva clave solo tras éxito: un reintento tras un fallo repite el mismo envío.
    setClave(crypto.randomUUID());
    setCuerpo("");
    setArchivos([]);
    recargar();
    actualizarContador();
  };

  const cerrar = async () => {
    setCerrando(true);
    const r = await cerrarSolicitud(solicitud.id);
    setCerrando(false);
    if (!r.success) {
      toast.error(r.error ?? "No se pudo cerrar la solicitud.");
      return;
    }
    setConfirmandoCierre(false);
    toast.success("Solicitud cerrada.");
    recargar();
    actualizarContador();
  };

  return (
    <>
      {volver}
      <div className="mb-4 space-y-2">
        <p className="font-mono text-xs font-semibold text-gray-500">{solicitud.codigo}</p>
        <h1 className="text-lg font-semibold text-gray-900">{solicitud.asunto}</h1>
        <p className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <EstadoSolicitud estado={solicitud.estado} />
          <span>{etiquetaCategoria(solicitud.categoria)}</span>
          <span>Creada {fechaHoraLima(solicitud.creada_en)}</span>
        </p>
      </div>

      {solicitud.advertencias.length > 0 && (
        <div className="mb-4 rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-900">
          Ya tiene una solicitud abierta de la misma categoría: {solicitud.advertencias.flatMap((a) => a.solicitudes).join(", ")}.
          Puede seguir con esta de todos modos.
        </div>
      )}

      <section className="mb-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-theme-xs">
        <h2 className="mb-3 text-base font-semibold text-gray-900">Conversación</h2>
        <Hilo mensajes={solicitud.mensajes} />
      </section>

      {cerrada ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-600 shadow-theme-xs">
          La solicitud está cerrada{solicitud.cerrada_por ? ` por ${solicitud.cerrada_por.toLowerCase()}` : ""}
          {solicitud.cerrada_en ? ` el ${fechaHoraLima(solicitud.cerrada_en)}` : ""}. No admite nuevas respuestas.
        </div>
      ) : (
        <>
          <form onSubmit={responder} noValidate className="mb-5 space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-theme-xs">
            <h2 className="text-base font-semibold text-gray-900">Responder</h2>
            <SelectorRemitente
              id="remitente-respuesta"
              ocupantes={ocupantes.datos ?? []}
              valor={remitente}
              onCambiar={setElegido}
              error={errorRemitente}
            />
            <div className="space-y-1.5">
              <Label htmlFor="respuesta">Mensaje ({cuerpo.length}/{MAX_TEXTO})</Label>
              <Textarea id="respuesta" rows={4} maxLength={MAX_TEXTO} value={cuerpo} onChange={(e) => setCuerpo(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Adjuntos</Label>
              {parametros.datos ? (
                <SelectorArchivos archivos={archivos} onCambiar={setArchivos} maximo={maximoAdjuntos} disabled={enviando} />
              ) : parametros.error ? (
                <ErrorCarga compacto mensaje={parametros.error} onReintentar={parametros.recargar} />
              ) : (
                <Cargando compacto texto="Cargando el límite de adjuntos…" />
              )}
            </div>
            <Button type="submit" className="w-full" loading={enviando} disabled={enviando || !parametros.datos || !!adjuntosMal}>
              Enviar respuesta
            </Button>
          </form>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-theme-xs">
            {confirmandoCierre ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-700">
                  ¿Cerrar la solicitud? Quedará registrado que la cerró el departamento y ya no admitirá respuestas.
                </p>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="outline" disabled={cerrando} onClick={() => setConfirmandoCierre(false)}>
                    Cancelar
                  </Button>
                  <Button variant="destructive" loading={cerrando} onClick={cerrar}>
                    Cerrar solicitud
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" className="w-full" onClick={() => setConfirmandoCierre(true)}>
                Cerrar solicitud
              </Button>
            )}
          </div>
        </>
      )}
    </>
  );
}
