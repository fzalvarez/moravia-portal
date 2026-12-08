import { AxiosError } from "axios";
import { authApi } from "@/shared/lib/auth-api";
import { getApiErrorMessage, type ApiErrorBody } from "@/shared/lib/http-error";
import { useAuthStore } from "../store/auth.store";
import { refrescarToken } from "./refrescarToken.service";
import type { TokenApi } from "../types";

export type ResultadoCambio =
  | { success: true }
  | { success: false; error: string; campo?: "actual" | "nueva"; mensajeCampo?: string };

const CAMPOS = { password_actual: "actual", password_nueva: "nueva" } as const;

// Usa el cliente de /auth: la respuesta trae la cookie de la sesión nueva.
const enviar = (actual: string, nueva: string) =>
  authApi.post<TokenApi>(
    "/cambiar-password",
    { password_actual: actual, password_nueva: nueva },
    { headers: { Authorization: `Bearer ${useAuthStore.getState().token}` } }
  );

const es401 = (error: unknown) => error instanceof AxiosError && error.response?.status === 401;

/** Cambia la contraseña y deja este dispositivo con la sesión nueva. */
export const cambiarPassword = async (actual: string, nueva: string): Promise<ResultadoCambio> => {
  try {
    const { data } = await enviar(actual, nueva).catch(async (error) => {
      if (es401(error) && (await refrescarToken())) return enviar(actual, nueva);
      throw error;
    });
    useAuthStore.getState().setToken(data.access_token, data.expires_in);
    return { success: true };
  } catch (error) {
    if (es401(error)) useAuthStore.getState().terminarSesion();
    const detalle =
      error instanceof AxiosError ? (error.response?.data as Partial<ApiErrorBody>)?.error?.details?.[0] : undefined;
    return {
      success: false,
      error: getApiErrorMessage(error, "No se pudo cambiar la contraseña."),
      campo: CAMPOS[detalle?.campo as keyof typeof CAMPOS],
      mensajeCampo: detalle?.mensaje,
    };
  }
};
