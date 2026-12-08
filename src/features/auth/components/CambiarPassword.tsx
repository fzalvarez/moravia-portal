import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRoundIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Campo } from "@/shared/components/Campo";
import { cambiarPassword } from "../services/cambiarPassword.service";
import { passwordSchema, type PasswordSchema } from "../validation/password.schema";

function Formulario({ usuario, onCerrar }: { usuario: string; onCerrar: () => void }) {
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordSchema>({ resolver: zodResolver(passwordSchema) });

  const onSubmit = async (d: PasswordSchema) => {
    setErrorEnvio(null);
    const r = await cambiarPassword(d.actual, d.nueva);
    if (r.success) {
      toast.success("Contraseña actualizada. Se cerraron las sesiones de los otros dispositivos.");
      onCerrar();
      return;
    }
    if (r.campo) setError(r.campo, { message: r.mensajeCampo ?? r.error }, { shouldFocus: true });
    setErrorEnvio(r.error);
  };

  const campo = (nombre: keyof PasswordSchema, etiqueta: string, autoComplete: string) => (
    <Campo id={nombre} etiqueta={etiqueta} error={errors[nombre]?.message}>
      <Input id={nombre} type="password" autoComplete={autoComplete} aria-invalid={!!errors[nombre]} {...register(nombre)} />
    </Campo>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4 border-t border-gray-100 pt-4" noValidate>
      {/* Para que el navegador asocie la contraseña guardada a la cuenta. */}
      <input type="text" autoComplete="username" value={usuario} readOnly hidden />
      <p className="rounded-lg border border-warning-200 bg-warning-50 px-3 py-2 text-[13px] leading-relaxed text-warning-800">
        La cuenta es compartida: al cambiarla, los demás dispositivos tendrán que entrar con la contraseña nueva.
      </p>
      {campo("actual", "Contraseña actual", "current-password")}
      {campo("nueva", "Contraseña nueva", "new-password")}
      {campo("confirmacion", "Repita la contraseña nueva", "new-password")}
      {errorEnvio && (
        <p role="alert" className="rounded-lg border border-error-200 bg-error-50 px-3 py-2 text-[13px] text-error-700">
          {errorEnvio}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="h-11 flex-1" onClick={onCerrar} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button type="submit" className="h-11 flex-1" loading={isSubmitting}>
          Guardar
        </Button>
      </div>
    </form>
  );
}

export function CambiarPassword({ usuario }: { usuario: string }) {
  const [abierto, setAbierto] = useState(false);

  if (abierto) return <Formulario usuario={usuario} onCerrar={() => setAbierto(false)} />;

  return (
    <Button variant="outline" className="mt-4 h-11 w-full" onClick={() => setAbierto(true)}>
      <KeyRoundIcon className="size-4" />
      Cambiar contraseña
    </Button>
  );
}
