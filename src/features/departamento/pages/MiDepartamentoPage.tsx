import { LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CambiarPassword } from "@/features/auth/components/CambiarPassword";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { logout } from "@/features/auth/services/logout.service";
import { Tarjeta } from "@/shared/components/Tarjeta";
import { Ocupantes } from "../components/Ocupantes";
import { Propiedad } from "../components/Propiedad";

export default function MiDepartamentoPage() {
  const usuario = useAuthStore((s) => s.usuario);
  const departamentoId = usuario?.departamento_id ?? "";

  return (
    <>
      <h1 className="mb-4 text-lg font-semibold text-gray-900">Mi departamento</h1>
      <div className="space-y-4">
        <Propiedad departamentoId={departamentoId} />
        <Ocupantes departamentoId={departamentoId} />
        <Tarjeta titulo="Mi cuenta">
          <p className="text-sm text-gray-500">Usuario</p>
          <p className="break-words text-sm font-medium text-gray-900">{usuario?.nombre_usuario}</p>
          <p className="mt-3 text-[13px] leading-relaxed text-gray-600">
            Es la cuenta de su departamento y la comparten sus ocupantes. Si olvidó la contraseña, pida un código
            nuevo a la administración.
          </p>
          <CambiarPassword usuario={usuario?.nombre_usuario ?? ""} />
          <Button variant="outline" className="mt-2 h-11 w-full" onClick={logout}>
            <LogOutIcon className="size-4" />
            Cerrar sesión
          </Button>
        </Tarjeta>
      </div>
    </>
  );
}
