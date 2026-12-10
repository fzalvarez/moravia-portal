import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeftIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { getOcupantes } from "@/features/departamento/services/departamento.service";
import { Cargando, ErrorCarga } from "@/shared/components/Estado";
import { Campo } from "@/shared/components/Campo";
import { SelectorArchivos } from "@/shared/components/SelectorArchivos";
import { Textarea } from "@/shared/components/Textarea";
import { errorArchivos } from "@/shared/lib/archivos";
import { useCarga } from "@/shared/hooks/useCarga";
import { SelectorRemitente } from "../components/SelectorRemitente";
import { crearSolicitud, getParametrosSolicitudes } from "../services/solicitudes.service";
import { useSolicitudesStore } from "../store/solicitudes.store";
import { CATEGORIAS, MAX_ASUNTO, MAX_TEXTO, type Categoria } from "../types";

type Errores = Partial<Record<"asunto" | "descripcion" | "remitente", string>>;

/** Alta de una solicitud. La clave de idempotencia se crea al abrir el formulario y se reutiliza en los reintentos. */
export default function NuevaSolicitudPage() {
  const navigate = useNavigate();
  const departamentoId = useAuthStore((s) => s.usuario?.departamento_id) ?? "";
  const ocupantes = useCarga(() => getOcupantes(departamentoId), [departamentoId]);
  const parametros = useCarga(getParametrosSolicitudes, []);
  const actualizarContador = useSolicitudesStore((s) => s.actualizar);
  const [clave] = useState(() => crypto.randomUUID());

  const [categoria, setCategoria] = useState<Categoria>("solicitud");
  const [asunto, setAsunto] = useState("");
  const [descripcion, setDescripcion] = useState("");
  // Por defecto, la primera persona vigente (el propietario, si lo hay).
  const [elegido, setElegido] = useState("");
  const remitente = elegido || (ocupantes.datos?.[0]?.id ?? "");
  const [archivos, setArchivos] = useState<File[]>([]);
  const [errores, setErrores] = useState<Errores>({});
  const [enviando, setEnviando] = useState(false);

  const volver = (
    <Link to="/solicitudes" className="mb-3 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
      <ChevronLeftIcon className="size-4" />
      Solicitudes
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

  const maximoAdjuntos = parametros.datos.max_adjuntos_mensaje;
  const adjuntosMal = errorArchivos(archivos, maximoAdjuntos);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nuevos: Errores = {};
    if (!asunto.trim()) nuevos.asunto = "Escriba el asunto.";
    if (!descripcion.trim()) nuevos.descripcion = "Describa la solicitud.";
    if (!remitente) nuevos.remitente = "Elija quién firma la solicitud.";
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0 || adjuntosMal) return;

    setEnviando(true);
    const r = await crearSolicitud({
      categoria,
      asunto: asunto.trim(),
      descripcion: descripcion.trim(),
      remitente_persona_id: remitente,
      clave_idempotencia: clave,
      archivos,
    });
    setEnviando(false);
    if (!r.success || !r.data) {
      toast.error(r.error ?? "No se pudo enviar la solicitud.");
      return;
    }
    actualizarContador();
    navigate(`/solicitudes/${r.data.id}`, { replace: true });
  };

  return (
    <>
      {volver}
      <h1 className="mb-1 text-lg font-semibold text-gray-900">Nueva solicitud</h1>
      <p className="mb-4 text-sm text-gray-500">La administración la recibe y responde desde el portal.</p>

      <form onSubmit={enviar} noValidate className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-theme-xs">
        <div className="space-y-1.5">
          <Label htmlFor="categoria">Categoría</Label>
          <select
            id="categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value as Categoria)}
            className="flex h-10 w-full min-w-0 rounded-lg border border-[#c3c6d6] bg-white px-3 text-sm text-[#0b1c30] outline-none focus:border-[#0052cc] focus:ring-2 focus:ring-[#0052cc]/20"
          >
            {CATEGORIAS.map((c) => (
              <option key={c.valor} value={c.valor}>
                {c.etiqueta}
              </option>
            ))}
          </select>
        </div>

        <Campo id="asunto" etiqueta={`Asunto (${asunto.length}/${MAX_ASUNTO})`} error={errores.asunto}>
          <Input id="asunto" maxLength={MAX_ASUNTO} value={asunto} aria-invalid={!!errores.asunto} onChange={(e) => setAsunto(e.target.value)} />
        </Campo>

        <Campo id="descripcion" etiqueta={`Descripción (${descripcion.length}/${MAX_TEXTO})`} error={errores.descripcion}>
          <Textarea
            id="descripcion"
            maxLength={MAX_TEXTO}
            aria-invalid={!!errores.descripcion}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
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
          <Label>Adjuntos</Label>
          <SelectorArchivos archivos={archivos} onCambiar={setArchivos} maximo={maximoAdjuntos} disabled={enviando} />
        </div>

        <Button type="submit" className="w-full" loading={enviando} disabled={enviando || !!adjuntosMal || ocupantes.datos.length === 0}>
          Enviar solicitud
        </Button>
      </form>
    </>
  );
}
