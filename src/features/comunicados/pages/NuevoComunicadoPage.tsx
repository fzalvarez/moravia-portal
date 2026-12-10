import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeftIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { getOcupantes } from "@/features/departamento/services/departamento.service";
import { SelectorRemitente } from "@/features/solicitudes/components/SelectorRemitente";
import { Campo } from "@/shared/components/Campo";
import { Cargando, ErrorCarga } from "@/shared/components/Estado";
import { SelectorArchivos } from "@/shared/components/SelectorArchivos";
import { Textarea } from "@/shared/components/Textarea";
import { useCarga } from "@/shared/hooks/useCarga";
import { errorArchivos } from "@/shared/lib/archivos";
import { getParametrosComunicados, publicarComunicado } from "../services/comunicados.service";
import { useComunicadosStore } from "../store/comunicados.store";
import { MAX_ASUNTO_COMUNICADO, MAX_CUERPO_COMUNICADO, TIPOS_FOTO, mensajeBloqueo } from "../types";

type Errores = Partial<Record<"asunto" | "cuerpo" | "remitente", string>>;

/** Alta de un comunicado. La clave de idempotencia se crea al abrir el formulario y se reutiliza en los reintentos. */
export default function NuevoComunicadoPage() {
  const navigate = useNavigate();
  const departamentoId = useAuthStore((s) => s.usuario?.departamento_id) ?? "";
  const ocupantes = useCarga(() => getOcupantes(departamentoId), [departamentoId]);
  const parametros = useCarga(getParametrosComunicados, []);
  const actualizarContador = useComunicadosStore((s) => s.actualizar);
  const [clave] = useState(() => crypto.randomUUID());

  const [asunto, setAsunto] = useState("");
  const [cuerpo, setCuerpo] = useState("");
  // Por defecto, la primera persona vigente (el propietario, si lo hay).
  const [elegido, setElegido] = useState("");
  const remitente = elegido || (ocupantes.datos?.[0]?.id ?? "");
  const [fotos, setFotos] = useState<File[]>([]);
  const [errores, setErrores] = useState<Errores>({});
  const [enviando, setEnviando] = useState(false);

  const volver = (
    <Link to="/comunicados" className="mb-3 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
      <ChevronLeftIcon className="size-4" />
      Comunicados
    </Link>
  );

  if ((ocupantes.cargando && !ocupantes.datos) || (parametros.cargando && !parametros.datos)) {
    return <>{volver}<Cargando /></>;
  }
  if (ocupantes.error || !ocupantes.datos) {
    return <>{volver}<ErrorCarga mensaje={ocupantes.error ?? "Sin datos."} onReintentar={ocupantes.recargar} /></>;
  }
  if (parametros.error || !parametros.datos) {
    return <>{volver}<ErrorCarga mensaje={parametros.error ?? "Sin datos."} onReintentar={parametros.recargar} /></>;
  }

  const p = parametros.datos;
  const bloqueo = mensajeBloqueo(p);
  if (bloqueo) {
    return (
      <>
        {volver}
        <h1 className="mb-3 text-lg font-semibold text-gray-900">Nuevo comunicado</h1>
        <div className="rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-900">{bloqueo}</div>
      </>
    );
  }

  const fotosMal = errorArchivos(fotos, p.max_fotos, TIPOS_FOTO);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nuevos: Errores = {};
    if (!asunto.trim()) nuevos.asunto = "Escriba el asunto.";
    if (!cuerpo.trim()) nuevos.cuerpo = "Escriba el texto del comunicado.";
    if (!remitente) nuevos.remitente = "Elija quién firma el comunicado.";
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0 || fotosMal) return;

    setEnviando(true);
    const r = await publicarComunicado({
      asunto: asunto.trim(),
      cuerpo: cuerpo.trim(),
      remitente_persona_id: remitente,
      clave_idempotencia: clave,
      fotos,
    });
    setEnviando(false);
    if (!r.success || !r.data) {
      toast.error(r.error ?? "No se pudo publicar el comunicado.");
      return;
    }
    actualizarContador();
    toast.success(
      r.data.estado === "pendiente"
        ? "Comunicado enviado. La administración lo revisará antes de publicarlo."
        : "Comunicado publicado."
    );
    navigate(`/comunicados/${r.data.id}`, { replace: true });
  };

  return (
    <>
      {volver}
      <h1 className="mb-1 text-lg font-semibold text-gray-900">Nuevo comunicado</h1>
      <p className="mb-4 text-sm text-gray-500">Lo verán los departamentos de su torre.</p>
      {p.requiere_aprobacion && (
        <div className="mb-4 rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-900">
          La administración revisará el comunicado antes de publicarlo.
        </div>
      )}

      <form onSubmit={enviar} noValidate className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-theme-xs">
        <Campo id="asunto" etiqueta={`Asunto (${asunto.length}/${MAX_ASUNTO_COMUNICADO})`} error={errores.asunto}>
          <Input id="asunto" maxLength={MAX_ASUNTO_COMUNICADO} value={asunto} aria-invalid={!!errores.asunto} onChange={(e) => setAsunto(e.target.value)} />
        </Campo>

        <Campo id="cuerpo" etiqueta={`Texto (${cuerpo.length}/${MAX_CUERPO_COMUNICADO})`} error={errores.cuerpo}>
          <Textarea
            id="cuerpo"
            maxLength={MAX_CUERPO_COMUNICADO}
            aria-invalid={!!errores.cuerpo}
            value={cuerpo}
            onChange={(e) => setCuerpo(e.target.value)}
          />
        </Campo>

        <SelectorRemitente
          id="remitente"
          ocupantes={ocupantes.datos}
          valor={remitente}
          onCambiar={setElegido}
          error={errores.remitente}
        />

        <div className="space-y-1.5">
          <Label>Fotografías</Label>
          <SelectorArchivos
            archivos={fotos}
            onCambiar={setFotos}
            maximo={p.max_fotos}
            disabled={enviando}
            tipos={TIPOS_FOTO}
            ayuda={`JPEG o PNG, hasta 10 MB cada una. Máximo ${p.max_fotos} por comunicado.`}
          />
        </div>

        <Button type="submit" className="w-full" loading={enviando} disabled={enviando || !!fotosMal || ocupantes.datos.length === 0}>
          Publicar comunicado
        </Button>
      </form>
    </>
  );
}
