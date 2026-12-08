// Contrato de la API (moravia-backend: unidades/schemas.py y personas/schemas.py).

export interface AnexoApi {
  id: string;
  tipo: "estacionamiento" | "deposito";
  codigo: string;
}

export interface EstructuraApi {
  tipo: "edificio" | "condominio";
  nombre: string | null;
  torres: { id: string; nombre: string }[];
}

export type TipoVinculo = "propietario" | "residente" | "inquilino";

export interface VinculoApi {
  id: string;
  persona_id: string;
  tipo: TipoVinculo;
  es_principal: boolean;
}

// A una cuenta de departamento la API no le entrega documento, teléfono ni
// correo (D-068): aquí no se declaran para que no se usen.
export interface PersonaApi {
  id: string;
  nombres: string;
  apellidos: string;
}

export interface Ocupante {
  id: string;
  nombre: string;
  tipos: TipoVinculo[];
  principal: boolean;
}
