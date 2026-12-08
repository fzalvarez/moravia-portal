# moravia-portal

Portal de los departamentos de Moravia: web adaptada al móvil e instalable como PWA. La
cuenta del departamento (una por departamento, compartida por sus ocupantes) consulta:

- **Inicio**: saldo pendiente hoy y el detalle del mes (deuda anterior, cuota, multas,
  ajustes, pagos y fecha de vencimiento).
- **Cuotas**: liquidación de cada mes con el detalle por concepto.
- **Pagos**: tres vistas. *Mis pagos* (con referencia y anulaciones), *Multas y ajustes*
  (con la política de multas vigente) y *Todo* (historial con el saldo después de cada
  movimiento).
- **Avisos**: comunicados de la administración, con la marca de leído.
- **Mi depto**: torre, piso, estacionamientos y depósitos; personas del departamento (sin
  documento ni contacto, D-068); y la cuenta, con el cierre de sesión.
- **Activar cuenta**: con el código que entrega la administración.

Solo consulta: los pagos los registra la administración. Especificación:
`moravia-backend/specs/002-portal-propietarios`. Avisos: `specs/003-avisos` (D-060). Pagos y
Mi depto: `specs/007-portal-mi-departamento`.

## Estado

En desarrollo local. **El portal no está desplegado**: para probarlo se usa el backend en
local.

## Desarrollo

```bash
pnpm install
pnpm dev        # http://localhost:5174 (la administración usa el 5173)
pnpm lint
pnpm build      # genera también el service worker y el manifiesto de la PWA
pnpm preview    # sirve el build con la PWA activa, en http://localhost:5174
```

Vite hace de proxy de `/api` y `/health` hacia `http://localhost:8000`, así que el
backend debe estar corriendo en ese puerto con `COOKIE_SECURE=false` (ver el README de
`moravia-backend`). El service worker solo se registra en el build (`pnpm preview`), no
con `pnpm dev`.

## Decisiones técnicas

- Mismo stack y piezas base que `moravia-frontend` (cliente HTTP, sesión en memoria con
  la cookie de refresco, formato de importes), copiadas y no compartidas por paquete.
- PWA con `vite-plugin-pwa` (`generateSW`): guarda en caché solo la aplicación, nunca las
  respuestas de la API. Al haber una versión nueva, el usuario decide cuándo actualizar.
- Para desplegarlo, la API debe quedar en el mismo sitio que el portal, para que funcione
  la cookie de refresco.
- `VITE_API_URL` (ver `.env.example`) es el origen de la API; vacío en desarrollo. Cada
  condominio es una instancia con su API (`<slug>-api.odyssoft.com`) y el valor se fija al
  compilar: un build del portal por instancia. El origen del portal debe figurar en
  `CORS_ORIGINS_RAW` de esa instancia, sin `*`.
- Las apps móviles serán nativas (Kotlin + Jetpack Compose y Swift + SwiftUI, D-066), con
  su propia especificación. Exigirán revisar en el backend cómo se renueva la sesión.

## Spec Kit

Constitución en `.specify/memory/constitution.md`; comandos `/speckit-*` en
`.claude/skills/`.
