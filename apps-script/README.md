# Mailer del formulario de contacto (Google Apps Script)

`Code.gs` es una Web App con `doPost`. Por cada envío válido manda **dos correos**:

1. **Solicitud entrante** → `LAMBDA_EMAIL`, con todos los datos y `replyTo` = correo de quien escribió.
2. **Confirmación** → a quien escribió. Es un texto genérico: no repite el nombre, la institución ni el mensaje (cualquiera puede escribir el correo de otra persona, y así el formulario no sirve para mandar spam desde la cuenta del laboratorio). Solo incluye el motivo, que viene de una lista cerrada.

Orden: primero LAMBDA, luego la confirmación. Si falla el correo a LAMBDA, responde `ok: false` y no manda confirmación. Si falla solo la confirmación, responde `ok: true` y el error queda en los registros (`console.error`).

## 1. Crear el proyecto

1. Entra a [script.google.com](https://script.google.com) con la **cuenta del laboratorio** (los correos saldrán desde ella).
2. **Nuevo proyecto**, borra el contenido y pega `apps-script/Code.gs`.
3. En `Code.gs`, cambia `SITE_URL` por la URL pública de la landing.
4. **Configuración del proyecto → Propiedades de la secuencia de comandos** (Script Properties):

| Propiedad | Obligatoria | Descripción |
|---|---|---|
| `LAMBDA_EMAIL` | Sí | Dirección que recibe las solicitudes. |
| `CONTACT_TO` | No | Respaldo: se usa solo si `LAMBDA_EMAIL` no existe (nombre de versiones anteriores). |

`GLOBAL_WINDOW` la crea el script solo (contador del tope global); no la edites.

Ningún correo va escrito en el código ni en el repo.

## 2. Desplegar como Web App

1. **Implementar → Nueva implementación → Aplicación web**.
2. **Ejecutar como:** yo. **Quién tiene acceso:** cualquier usuario.
3. **Implementar** y autoriza los permisos (enviar correo, caché, propiedades y bloqueos).
4. Copia la URL que termina en `/exec`.

## 3. Conectar la landing

1. Copia `.env.example` a `.env` y pon la URL: `VITE_CONTACT_ENDPOINT=https://script.google.com/macros/s/…/exec`.
2. Haz el build **después** de definirla (Vite la incrusta en el bundle): `pnpm run build`.
3. Publica: `figma make deploy --build-dir dist`.

`.env` está ignorado por git. No subas la URL real al repo.

Como la URL queda visible en el sitio, el endpoint es público; por eso el script tiene honeypot, tiempo mínimo de llenado, validación en servidor, un envío por correo cada 5 minutos y un tope global de 30 envíos por hora (`EMAIL_COOLDOWN_SECONDS` y `GLOBAL_MAX_PER_HOUR` en `Code.gs`).

## 4. Publicar cambios sin cambiar la URL

Si cambias `Code.gs`, **no crees otra implementación** (la URL cambiaría):

**Implementar → Gestionar implementaciones →** lápiz (editar) en la implementación activa **→ Versión: Nueva versión → Implementar.**

Si el cambio añade permisos nuevos, Google pedirá autorizarlos otra vez.

## 5. Cuotas

`MailApp` permite unos **100 destinatarios por día** en cuentas gratuitas de Gmail y unos **1,500** en Google Workspace (Google puede cambiar estos números; consulta la página de cuotas de Apps Script). **Cada envío del formulario cuenta como 2 correos**, así que con una cuenta gratuita caben unos 50 envíos al día. El tope global de 30 por hora cabe dentro de esa cuota.

## 6. Registros de ejecución

En el editor: **Ejecuciones** (menú de la izquierda). Ahí aparecen cada petición y los `console.error` / `console.warn` (fallo de correo, tope global alcanzado, propiedad sin configurar).

## 7. Prueba manual

1. Con la URL ya en `.env`, abre la landing (`pnpm dev` o el sitio publicado) y espera al menos 3 segundos.
2. Llena el formulario con un correo tuyo y envía. Deben llegar **dos correos**: la solicitud a `LAMBDA_EMAIL` (al responderle, el destinatario es tu correo) y la confirmación a tu correo (revisa también spam).
3. **Rate limit:** reenvía con el mismo correo antes de 5 minutos. El sitio debe mostrar el error genérico y no debe llegar nada.
4. **Honeypot:** en las herramientas del navegador, escribe algo en el campo oculto `website` y envía. El sitio muestra éxito, pero no llega ningún correo.
5. **Tope global:** baja `GLOBAL_MAX_PER_HOUR` a 1 temporalmente, envía dos veces con correos distintos y comprueba que el segundo falla. Después restaura el valor y publica una nueva versión.
