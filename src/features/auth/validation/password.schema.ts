import { z } from "zod";

// Misma política que la activación (D-028); el backend la vuelve a comprobar.
export const passwordSchema = z
  .object({
    actual: z.string().min(1, "Escriba su contraseña actual").max(200, "Máximo 200 caracteres"),
    nueva: z.string().min(10, "Mínimo 10 caracteres").max(200, "Máximo 200 caracteres"),
    confirmacion: z.string(),
  })
  .refine((d) => d.nueva === d.confirmacion, {
    path: ["confirmacion"],
    message: "Las contraseñas no coinciden",
  });

export type PasswordSchema = z.infer<typeof passwordSchema>;
