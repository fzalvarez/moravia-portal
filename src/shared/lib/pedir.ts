import { getApiErrorMessage } from "./http-error";
import type { ServiceResponse } from "@/shared/types/service.types";

/** Envuelve una petición en la respuesta común de los servicios. */
export async function pedir<T>(peticion: () => Promise<T>, fallo: string): Promise<ServiceResponse<T>> {
  try {
    return { success: true, data: await peticion() };
  } catch (error) {
    return { success: false, error: getApiErrorMessage(error, fallo) };
  }
}
