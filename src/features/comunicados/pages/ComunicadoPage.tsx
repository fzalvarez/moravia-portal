import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeftIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fechaHoraLima } from "@/features/solicitudes/utils/fecha";
import { Cargando, ErrorCarga } from "@/shared/components/Estado";
import { useCarga } from "@/shared/hooks/useCarga";
import { descargarFoto, getComunicado, marcarComunicadoLeido, retirarComunicado } from "../services/comunicados.service";
import { useComunicadosStore } from "../store/comunicados.store";
import { etiquetaEstado, type FotoApi } from "../types";

/** Detalle de un comunicado. Al abrir uno ajeno se marca como leído; el autor puede retirar los suyos. */
export default function ComunicadoPage() {
  const { id = "" } = useParams();
  const { datos, cargando, error, recargar } = useCarga(() => getComunicado(id), [id]);
  const actualizarContador = useComunicadosStore((s) => s.actualizar);
  const [confirmando, setConfirmando] = useState(false);
  const [retirando, setRetirando] = useState(false);
  const propio = datos?.propio;
  const leido = datos?.leido;

  useEffect(() => {
    if (!id || propio !== false || leido !== false) return;
    marcarComunicadoLeido(id).then((r) => {
      if (r.success) actualizarContador();
    });
  }, [id, propio, leido, actualizarContador]);

  const volver = (
    <Link to="/comunicados" className="mb-3 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
      <ChevronLeftIcon className="size-4" />
      Comunicados
    </Link>
  );

  if (cargando && !datos) return <Cargando />;
  if (error || !datos) return <>{volver}<ErrorCarga mensaje={error ?? "Sin datos."} onReintentar={recargar} /></>;

  const retirable = datos.propio && (datos.estado === "pendiente" || datos.estado === "publicado");

  const abrirFoto = async (foto: FotoApi) => {
    const r = await descargarFoto(foto);
    if (!r.success) toast.error(r.error ?? "No se pudo abrir la fotografía.");
  };

  const retirar = async () => {
    setRetirando(true);
    const r = await retirarComunicado(id);
    setRetirando(false);
    if (!r.success) {
      toast.error(r.error ?? "No se pudo retirar el comunicado.");
      return;
    }
    setConfirmando(false);
    toast.success("Comunicado retirado.");
    recargar();
    actualizarContador();
  };

  return (
    <>
      {volver}
      <h1 className="text-lg font-semibold text-gray-900">{datos.asunto}</h1>
      <p className="mb-4 text-sm text-gray-500">
        {datos.remitente_nombre} · Departamento {datos.departamento_codigo}
        {datos.torre ? ` · ${datos.torre}` : ""}
      </p>

      <div className="mb-4 space-y-1 rounded-2xl border border-gray-100 bg-white p-4 text-sm shadow-theme-xs">
        <p>
          <span className="text-gray-500">Estado: </span>
          <span className="font-medium text-gray-900">{etiquetaEstado(datos)}</span>
        </p>
        {datos.publicado_en && <p className="text-gray-600">Publicado el {fechaHoraLima(datos.publicado_en)}</p>}
        {datos.vence_en && <p className="text-gray-600">{datos.vencido ? "Venció el" : "Vence el"} {fechaHoraLima(datos.vence_en)}</p>}
        {datos.estado === "rechazado" && datos.motivo_rechazo && (
          <p className="pt-1 text-error-700">Motivo del rechazo: {datos.motivo_rechazo}</p>
        )}
        {datos.estado === "retirado" && (
          <p className="pt-1 text-gray-700">
            Retirado por {datos.retirado_por ?? "el departamento"}
            {datos.motivo_retiro ? `: ${datos.motivo_retiro}` : ""}
          </p>
        )}
      </div>

      <div className="mb-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-theme-xs">
        <p className="whitespace-pre-line text-sm text-gray-800">{datos.cuerpo}</p>
      </div>

      {datos.fotos.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {datos.fotos.map((f) => (
            <Button key={f.id} variant="outline" size="sm" onClick={() => abrirFoto(f)}>
              {f.nombre_archivo}
            </Button>
          ))}
        </div>
      )}

      {retirable && !confirmando && (
        <Button variant="outline" onClick={() => setConfirmando(true)}>
          Retirar comunicado
        </Button>
      )}
      {retirable && confirmando && (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 text-sm shadow-theme-xs">
          <p className="mb-3 text-gray-800">¿Retirar este comunicado? Dejará de verlo su torre.</p>
          <div className="flex gap-2">
            <Button loading={retirando} onClick={retirar}>
              Sí, retirar
            </Button>
            <Button variant="outline" disabled={retirando} onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
