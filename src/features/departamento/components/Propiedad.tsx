import { useCarga } from "@/shared/hooks/useCarga";
import { Cargando, ErrorCarga } from "@/shared/components/Estado";
import { Tarjeta } from "@/shared/components/Tarjeta";
import { getPropiedad } from "../services/departamento.service";

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-sm text-gray-500">{etiqueta}</dt>
      <dd className="min-w-0 break-words text-right text-sm font-medium text-gray-900">{valor}</dd>
    </div>
  );
}

export function Propiedad({ departamentoId }: { departamentoId: string }) {
  const { datos, cargando, error, recargar } = useCarga(() => getPropiedad(departamentoId), [departamentoId]);

  const contenido = () => {
    if (cargando && !datos) return <Cargando compacto />;
    if (error || !datos) return <ErrorCarga compacto mensaje={error ?? "Sin datos."} onReintentar={recargar} />;
    const { departamento, anexos, estructura } = datos;
    // En un edificio la única torre es el propio edificio: no se muestra.
    const torre = estructura?.tipo === "condominio" ? estructura.torres.find((t) => t.id === departamento.torre_id) : undefined;
    const codigos = (tipo: string) => anexos.filter((a) => a.tipo === tipo).map((a) => a.codigo).join(", ");
    return (
      <>
        <dl className="divide-y divide-gray-100">
          {estructura?.nombre && (
            <Dato etiqueta={estructura.tipo === "edificio" ? "Edificio" : "Condominio"} valor={estructura.nombre} />
          )}
          <Dato etiqueta="Departamento" valor={departamento.codigo} />
          {torre && <Dato etiqueta="Torre" valor={torre.nombre} />}
          {departamento.piso !== null && <Dato etiqueta="Piso" valor={String(departamento.piso)} />}
          {codigos("estacionamiento") && <Dato etiqueta="Estacionamientos" valor={codigos("estacionamiento")} />}
          {codigos("deposito") && <Dato etiqueta="Depósitos" valor={codigos("deposito")} />}
        </dl>
        {anexos.length === 0 && (
          <p className="mt-2 text-[13px] text-gray-500">No tiene estacionamientos ni depósitos registrados.</p>
        )}
      </>
    );
  };

  return <Tarjeta titulo="Mi propiedad">{contenido()}</Tarjeta>;
}
