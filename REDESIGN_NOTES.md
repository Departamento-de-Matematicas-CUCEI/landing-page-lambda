# LAMBDA — Notas del rediseño

## Stack detectado

- React 19 + Vite 8 + TypeScript 5.9, exportado de Figma Make (plugins propios en `vite.config.ts`, configuración de sitio en `.figma/make/site.json`).
- Tailwind CSS v4 (`@import "tailwindcss"`, sin `tailwind.config`). Los tokens se definen con `@theme` en `src/index.css`.
- Sin librería de animación instalada (no venía `motion`). Se añadió `motion@12` (`motion/react`). No se usa `framer-motion`.
- Todo el sitio vivía en un único `src/App.tsx` (779 líneas) + `src/index.css` (271 líneas). No hay componentes de UI generados sin usar, ni imports `figma:asset/...`.
- Sin linter configurado: se añadió `oxlint` y los scripts `typecheck` y `lint`.
- El directorio no era un repositorio git. Se inicializó y se hizo un commit base con el export original antes de tocar nada.
- Entorno: en esta máquina no hay Node instalado globalmente; se trabajó con un Node 22 portátil en un directorio temporal. Para desarrollar localmente hace falta Node 22 + pnpm 10 (ver `.mise.toml`).

## Problemas detectados (top 10)

1. **El formulario simula éxito** si no hay endpoint (`setTimeout(() => setStatus("success"))`). Además no tiene timeout, no lee la respuesta JSON y descarta los datos al tener éxito sin confirmar.
2. **Fuentes desde Google Fonts** con `@import url(...)` bloqueante en CSS; no autoalojadas.
3. **Colores sueltos fuera de paleta** por todo el CSS (`#b7c6ce`, `#375164`, `#e7edef`, `#051823`, `#26a9d1`…). El cian usado no es el de la órbita del logo.
4. **Sin narrativa de color**: bloques aislados (papel / navy / gris) que alternan de golpe.
5. **Animación del logo genérica**: barrido con `clip-path` y una trayectoria inventada que no sigue la órbita real.
6. **Contenido inexacto respecto al PDF**: afiliación de Barba Franco truncada, roles "Colaborador por proyecto" inventados, visión redactada como consolidación, motivos de contacto distintos, faltan participantes en formación, protocolo de 3 fases y nota de bioética; el diagrama usa nodos que no están en el PDF.
7. **Etiquetas ilegibles**: tamaños fijos de 8–10px en metadatos y pies.
8. **Menú móvil incompleto**: sin Esc, sin gestión de foco; el header no se adapta al tono de la sección.
9. **SEO/metadatos rotos**: `lang="es"`; el plugin de Figma inyecta `og:title = "Figma Make App"` (no hay `title` en `site.json`) y un segundo favicon (el genérico de Figma).
10. **Tarjetas de equipo con `tabIndex=0`** sin acción (paradas de tabulación vacías), rejilla 4→2→1 que deja columnas enormes en móvil, y un sello "Identidad por confirmar" superpuesto en cada retrato.

## Qué se conserva

- Stack, `vite.config.ts` y plugins de Figma Make.
- Patrones correctos del formulario: honeypot, `aria-invalid` + `aria-describedby`, POST con `Content-Type: text/plain`, variable `VITE_CONTACT_ENDPOINT`.
- Enlace "Saltar al contenido".
- Todos los assets de `public/`. El enlace a la propuesta en PDF se conserva (en la sección Laboratorio).
- `public/images/atmosphere/microscopic-blue.jpg` queda en disco pero no se usa (no encaja con la dirección monocromática; no se borra).

## Medidas extraídas del logo (script sobre píxeles del PNG)

- `--accent-from: #6FD5F2` (extremo inferior izquierdo de la órbita)
- `--accent-to: #4191D9` (extremo superior derecho)
- `--brand-gray: #898F9C` (λ). Contraste sobre `navy-950`: 5.35:1, no se recolorea.
- El PNG ya tiene canal alfa real (88 % de píxeles transparentes): no hizo falta quitar fondo.

## Contraste verificado (WCAG, script)

| Tono | Fondo | Texto | Secundario | Metadata grande |
|---|---|---|---|---|
| dark | 950 / 900 / 800 | 100 (16 / 13.4 / 10.6) | 300 (11.3 / 9.5 / 7.5) | 400 (8.0 / 6.7 / 5.3) |
| light | 100 / 200 | 950 (16 / 14.1) | 700 (7.7 / 6.8) | 600 solo sobre 100 (4.55) |
| mid | 300 | 950 (11.3) | 800 (7.5) | 700 (5.4) |

El acento `#4191D9` da 3.08:1 sobre 100 y falla sobre 200/300, así que en tonos claros los anillos de foco son navy con una línea interior de acento.

## Decisiones donde había ambigüedad

- **Rutas**: los materiales no están donde dice el encargo. Se usan `public/documents/propuesta-lambda.pdf`, `public/images/branding/lambda-symbol.png` y `public/images/branding/udg-cucei-lockup.png` (blanco sobre transparente, válido para fondos oscuros). No se movieron.
- **Narrativa de color y contraste**: una capa fija que cambia de color de forma uniforme en todo el viewport deja inevitablemente texto de la sección saliente sobre colores intermedios (las zonas de respiro de 20–30vh no cubren la pantalla). Por eso: cada bloque pinta su color sólido; las zonas de respiro son ventanas a la capa fija, con bordes difuminados hacia el color de cada vecino, y la capa hace crossfade de opacidad (`useScroll` + `useTransform`) mientras la zona cruza la pantalla. El texto nunca queda sobre un fondo intermedio. Sin JS o con `prefers-reduced-motion`, las zonas usan un degradado CSS estático.
- **"El laboratorio" (oscuro → claro)** se divide en dos: la declaración en serif sobre oscuro y, tras una zona de respiro, la ficha y el contexto sobre claro.
- **"Misión, visión y valores" (claro → Midnight)**: misión y visión sobre claro; los valores ya sobre Midnight, enlazando con Colaboración.
- **Retratos**: no son interactivos, así que no se les da `tabIndex` (evita paradas vacías). El estilo de `:focus-visible` existe y se activa si en el futuro enlazan a un perfil.
- **Wordmark**: desde la ronda 4 se usa el wordmark oficial (ver "Ronda 4").
- **Contenido visible sin JS**: el build (`pnpm run build`, que es lo que ejecuta el deploy de Figma Make) prerenderiza la página con `react-dom/server` (`src/entry-server.tsx` + `scripts/prerender.mjs`) y el cliente hidrata. Los estados ocultos de las animaciones solo existen con `.motion-ready`, que añade un script en `<head>` y que se retira solo si el bundle no arranca en 4 s.
- **H1 del hero**: `clamp(2.75rem, …, 7.5rem)` en lugar de partir de 3.5rem; con 3.5rem "conocimiento" desborda a 320px.
- **Movimiento sin el bundle de componentes de motion**: se usan solo `useScroll`/`useTransform` y los valores se escriben directamente en `style` (`useBindStyle`). JS: 117 KB → 83 KB gzip.
- **Logo UdeG | CUCEI**: el PNG original (5500 px, 370 KB) se conserva; el sitio usa una copia reescalada `udg-cucei-lockup-960.png` (82 KB), sin otro cambio.
- **Favicon / Open Graph**: `favicon-32.png`, `apple-touch-icon.png` y `og-image.png` se generaron a partir del PNG oficial (sin redibujar). `public/favicon.svg` (icono genérico de Figma) ya no se referencia.
- **Imagen atmosférica** (`microscopic-blue.jpg`) no se usa; se deja sin borrar. `react-router` ya se usa desde la ronda 7 (no se elimina).

## Verificación (fase 7)

- `pnpm typecheck`, `pnpm lint` (oxlint) y `pnpm build` sin errores ni avisos.
- Capturas Playwright (frames reales de viewport) en 320, 375, 768, 1024, 1440 y 1920: sin overflow horizontal (`scrollWidth === clientWidth`), sin errores de consola ni de hidratación.
- Teclado: orden lógico (skip link → header → hero → … → formulario → footer), foco visible en todos los elementos; menú móvil con `aria-expanded`, foco atrapado, Esc cierra y devuelve el foco al botón.
- `prefers-reduced-motion`: todo visible, logo completo, zonas de respiro con degradado estático, sin parallax ni dibujo.
- Sin JS: 9 secciones, 8 personas y todo el texto presentes; solo el panel del menú móvil (cerrado) queda oculto y el botón "Menú" no se muestra.
- axe-core 4.10 (WCAG 2.1 A/AA + best practices) en 1440, 375 y 1440 con reduced motion: 0 violaciones. Los "incompletos" de contraste son texto sobre la textura de grano, que axe no puede medir; esos pares están cubiertos por la tabla de contraste.
- Formulario probado contra un endpoint simulado: validación en línea con foco en el primer error, estado "en configuración" sin endpoint (nunca éxito simulado), éxito, error del servidor y timeout de 15 s, conservando los datos.
- Lighthouse no está disponible en esta máquina; no se midió.

## Ronda 2 (ajustes)

- **Estructura**: Hero · ¿Qué es LAMBDA? · Investigación · Equipo · Publicaciones · Contacto · Footer. Se eliminaron Misión/visión/valores, Colaboración, el diagrama de dominios, "Participantes en formación", los eyebrows numerados y toda numeración decorativa.
- **Una sección = una vista**: secciones de `100svh` menos el header compacto, `scroll-margin-top` y transiciones de color en los bordes. Snap `proximity` solo en ≥1024×700 y solo si todas caben (`useSnapWhenFits`). Verificación: `scripts/qa/check-one-view.mjs`.
- **Contenido recortado para caber**: afiliaciones condensadas (Barba Franco, Velarde, Barrientos); "¿Qué es LAMBDA?" resume misión y declaración de motivos en dos párrafos; equipo sin texto introductorio; formulario con Institución y Motivo en filas completas y textarea más bajo en pantallas cortas.
- **Desarrollo desde WSL**: `node_modules` se instala desde WSL (los atajos de `.bin` de Windows no existen). Typecheck, lint y build se ejecutaron desde WSL; no se reinstalaron dependencias.

### Videos

- **Originales** en `assets-src/videos/` (ignorada por git). Origen probable: **Pixabay** (formato de nombre `NNNNNN-NNNNNNNNN_medium.mp4`) — **pendiente de confirmar** la fuente y su licencia.
- **El de Contacto (`129921-…`) es un cerebro luminoso de partículas**, algo que el encargo original prohibía. Se usa completo y teñido por decisión expresa (ronda 2).
- **Codificación** (ffmpeg 6.1 en WSL): loop limpio con crossfade (hero, red, esfera, partículas) o ida y vuelta (fluido, cuyo primer segundo arranca en negro); sin audio; 1280 px y versión 720 px para móvil; WebM VP9 + MP4 H.264 `+faststart`; póster WebP. Los de detalle fino (red, esfera, partículas) usan bitrate objetivo a dos pasadas para quedar ≤ 2 MB.
- **Color**: fluido y partículas se desaturan y se tiñen a los azules de la paleta al codificar (mezcla de canales); la red de líneas lleva un tinte azul muy leve; la malla y la esfera ya eran azules y no se tocaron.
- **Comportamiento** (`AmbientVideo`): solo reproduce el video más visible; pausa fuera de pantalla; póster únicamente con `prefers-reduced-motion`, `saveData` o conexión 2G; las fuentes y pósters de las secciones no visibles se cargan al acercarse (la carga inicial solo incluye el póster del hero).

## Ronda 3

- Los cinco videos son wallpaper de pantalla completa de su sección (sin marco ni etiquetas); las secciones con video pasan a tono oscuro y Equipo queda claro. Overlays navy más densos del lado del texto; contraste mínimo medido 6.8:1 sobre el fotograma más claro de cada video, sin necesidad de más overlay del previsto.
- Investigación vuelve al índice recorrido con scroll e ilustración sticky (sin números). Es la única sección exenta de "una vista" (`data-free`): sin scroll-snap y fuera de `scripts/qa/check-one-view.mjs`.

## Ronda 4

- **Tipografía**: Poppins (300/400/500/600, autoalojada) como única familia. Titulares en 300 con énfasis en 600 en lugar de cursiva serif; frase de "¿Qué es LAMBDA?" con palabras clave en 500; etiquetas, navegación y botones en 500.
- **Wordmark oficial**: original intacto en `public/images/branding/lambda-wordmark-original.png`. Derivados generados por script (desmezcla alfa del blanco, recorte al contenido, remuestreo en espacio premultiplicado, 753×96 px = 3× de ~32 px): `lambda-wordmark.png` (colores originales) y `lambda-wordmark-light.png`.
- **`lambda-wordmark-light.png` es una adaptación**: letras en `navy-100` y triángulos con su teal original (`#197C93`). **Pendiente de aprobación del laboratorio.**
- Contraste del teal: 3.59:1 sobre `navy-950`, 3.01:1 sobre `navy-900` (≥ 3:1 como elemento gráfico; justo en el límite sobre 900).
- **Color oficial pendiente**: el wordmark usa teal y el símbolo λ actual usa una órbita cian; el laboratorio debe confirmar cuál es la versión de color oficial. El acento del sitio sigue centralizado en `--accent-from` / `--accent-to`.
- El wordmark aparece en header (versión según el tono de la sección debajo), menú móvil y footer. **No se colocó en el hero**: con él, el hero dejaba de caber en 1366×768 (782 px) y 1280×720, y repetía el wordmark del header inmediatamente encima.
- `public/og-image.png` se generó con la tipografía anterior; conviene regenerarla con Poppins y el wordmark.

## Ronda 5

- **Pantallas**: 11 pantallas de `100svh` (hero, ¿Qué es LAMBDA?, 5 de investigación, 2 de equipo, publicaciones, contacto) con `scroll-snap-type: y mandatory` + `scroll-snap-stop: always` en escritorio, activado solo si todas caben (`useSnapWhenFits`); `proximity` en móvil. Investigación y Equipo usan un único wallpaper `sticky` cada uno.
- **Video del Equipo** (`54616-…`, origen probable Pixabay, pendiente de confirmar): arco de filamentos fibrosos, como una membrana o tejido al microscopio, con partículas teal y azules sobre negro. Se codificó invertido y desaturado (papel claro, filamentos azul grisáceo) y se muestra con `mix-blend-mode: multiply` al 28 % sobre `navy-100`/`navy-200`, como textura.
- **Recorrido de color**: hero 950 · ¿Qué es? 900 · investigación 900 → 850 → 800 → 750 → 700 · equipo 100/200 (texto oscuro) · publicaciones overlay 700 → 600 · contacto 950. Contraste verificado sobre el fotograma más claro y el más oscuro de cada video (mínimo 4.95:1).
- **Equipo**: la foto se muestra solo con `photoConfirmed: true` por persona en `src/data/people.ts` (antes un interruptor global `SHOW_TEAM_PHOTOS`); tarjetas 5:8 tipo molab con iniciales; afiliación abreviada (`affiliationShort`) con la completa en `title` y para lectores de pantalla.

## Pendientes / Preguntas

- **[PREGUNTAR] Categoría administrativa** (Asociado A, Titular B…): no se publica. Está en el PDF; confirmar si se quiere mostrar.
- **Retratos `portrait-pending-01/02/03.jpg` sin identificar**: ninguno se usa ya. Asignación heredada del sitio anterior (no confirmada): 01 → Dra. Emilia Fregoso, 02 → Dr. Ernesto Urenda (sustituida por su foto oficial), 03 → Lic. Ricardo Águila (ya tiene foto propia desde la ronda 8). Pendiente que el laboratorio los identifique; no se asignan a nadie.
- **Retratos faltantes y datos pendientes** (desde la ronda 9): ver «Ronda 10» (resultado definitivo de Miembros) y `MEMBER_NOTES` en `src/data/people-notes.ts`.
- **Logo**: no hay SVG oficial. Confirmar la versión de color oficial (teal del wordmark vs. cian de la órbita del λ) y aprobar la versión clara del wordmark. La portada del PDF usa otra versión de color (λ azul marino con órbita teal, según el encargo; no se pudo renderizar el PDF en esta máquina para verificarlo). Se usa el PNG proporcionado.
- **Endpoint del formulario**: falta desplegar `apps-script/Code.gs`, definir `CONTACT_TO` en Script Properties y poner la URL en `VITE_CONTACT_ENDPOINT`.
- **Open Graph**: `og:image` es relativa (`/og-image.png`) porque no hay dominio definido; algunas redes requieren URL absoluta. Actualizar `.figma/make/site.json` cuando exista el dominio.
- **Videos**: confirmar origen y licencia (probablemente Pixabay). Si cambian los originales, regenerar `public/videos/` con ffmpeg.
- **Publicaciones**: la sección pasó a Newsletter en la ronda 7 y `publications.ts` se eliminó.
- **Indexación**: `.figma/make/site.json` tiene `robots.index: false` (el sitio emite `noindex`). Se deja así; cambiarlo cuando se publique oficialmente.

## Ronda 6 — dimensionado consciente del alto

- **Causa**: los tamaños grandes escalaban solo con `vw`; en pantallas anchas y bajas (1920×910) el hero no cabía (titular en 5 líneas, λ de 74svh, eyebrow contra el header, logos UdeG/CUCEI cortados).
- **Tokens** (`src/styles/base.css`): `--fs-hero`, `--fs-display`, `--fs-statement` y `--fs-h3` usan `min(…vw, …svh)` dentro de `clamp`. El titular del hero pasa a máx. 3,5 rem y `max-width: 15em`.
- **Hero** (`hero.css`, ≥1024 px): λ con `width: min(100%, 64svh, 820px)` (≈ 61 svh de alto) sin márgenes negativos, centrada con el bloque de texto; separación del header y entre bloques en `svh`; logos UdeG/CUCEI escalan con el alto.
- **Pantallas bajas**: media queries `max-height` (820 px y 700 px) condensan Contacto y ¿Qué es LAMBDA?. A ≤ 700 px de alto se oculta el párrafo introductorio de Contacto y el segundo párrafo de ¿Qué es LAMBDA? (el resto del texto se conserva); la ayuda del campo Mensaje queda solo para lectores de pantalla. Entre 1024 y 1279 px de ancho, ¿Qué es LAMBDA? apila el enunciado y la descripción en dos columnas.
- **Snap**: el umbral de alto baja de 700 a 560 px (`base.css` y `SNAP_QUERY`); `useSnapWhenFits` sigue comprobando que todas las pantallas caben antes de activarlo.
- **QA** (`scripts/qa/check-one-view.mjs`): matriz de 12 viewports (1920×910, 1920×1080, 2560×1300, 1536×730, 1280×650, 1440×900, 1366×768, 1024×768, 768×1024, 390×844, 375×667, 360×740). En escritorio exige pantalla ≤ viewport, contenido que cabe, ningún hijo visible fuera de su sección, separación del header, titular ≤ 3 líneas, λ ≤ 62 svh y logos dentro de la pantalla. En todas, sin desbordamiento lateral. Se ejecuta con `prefers-reduced-motion` para medir el diseño final.

## Foto confirmada: Dr. Ernesto Urenda Cázares

- Original intacto: `public/images/people/ernesto-urenda.jpg` (1200×1600). `scripts/make-portrait.py` deriva `ernesto-urenda-{160,240,320,480,640}.{avif,webp,jpg}` (1x/2x de la tarjeta, ≤ 310 px): recorte 5:8 conservando toda la altura y recortando 100 px por lado (sin retoque ni cambio de fondo). Para otra persona: `python3 scripts/make-portrait.py public/images/people/<slug>.jpg`, y en `people.ts` `photoConfirmed: true` + `photo: { src: "/images/people/<slug>" }`.
- `Team.tsx` sirve `<picture>` (AVIF → WebP → JPG) con `srcset`/`sizes` y dimensiones reservadas; si la imagen no carga, vuelve a las iniciales. `check-one-view.mjs` falla si un retrato confirmado no carga.
- La foto tiene fondo blanco; en escala de grises resalta algo más que las tarjetas de iniciales. Es la apariencia de la fotografía oficial y no se modificó.

## Ronda 7

### Ilustraciones de investigación
- `src/components/research/geometry.ts` normaliza cada dibujo (`normalize()`): calcula su caja y reescala las **coordenadas** (no el trazo) para ocupar el 86 % del marco de 400×400, centrado. Mismo contenedor, mismo `viewBox` y mismos grosores en las cinco. La malla y el plano de fase se hicieron menos achatados y la señal se estiró en vertical.

### Texto justificado
- `base.css`: `text-align: justify`, `text-justify: inter-word`, `hyphens: auto` (`<html lang="es-MX">`) y `hyphenate-limit-chars: 5 2 2` para los párrafos de cuerpo (`.prose`, `.lead`, avisos del formulario, pie de página, resumen/cuerpo del Newsletter). No se justifican títulos, botones, navegación, etiquetas, nombres ni campos. Con `hyphenate-limit-chars: 6 3 3` aparecían huecos grandes a 320 px; con `5 2 2` desaparecen.

### Newsletter (contenido en Markdown)
- **Rutas** (`react-router`): `/` (landing), `/newsletter`, `/newsletter/:slug`, y `*` → "Página no encontrada". `#publicaciones` redirige a `#newsletter` (`Newsletter.tsx`).
- **Contenido**: un archivo por entrega en `src/content/newsletter/`; el nombre es la URL (`2026-11-modelo-sepsis.md` → `/newsletter/2026-11-modelo-sepsis`; solo minúsculas, números y guiones).
- **Capa de acceso** `src/lib/newsletter.ts`: único módulo que importa los `.md` (`import.meta.glob`). Expone `getEntregas()` y `getEntrega(slug)` (asíncronas). Los componentes no conocen los archivos; para pasar a un CMS o API solo se cambia ese archivo. `src/lib/useNewsletter.ts` precarga los datos antes de renderizar (servidor e hidratación) para que no haya diferencias.
- **Frontmatter** (`src/lib/frontmatter.ts`, lector propio sin librerías). Obligatorios: `titulo`, `fecha` (YYYY-MM-DD real), `resumen`, `imagen`, `alt`. Opcionales: `imagenes` (lista de `{ src, alt }`), `enlaces` (lista de `{ texto, url }`) y `etiquetas`. Una entrega con un campo obligatorio faltante o mal formado **no se publica**: se reporta en la consola (`[newsletter] «archivo» NO se publica…`) y el build imprime el error en rojo al final (`scripts/prerender.mjs`), sin interrumpir el resto del sitio.
- **Markdown** (`src/components/Markdown.tsx`): títulos (`#` baja a `h2`; el título de la entrega es el `h1`), párrafos, listas, citas, imágenes, negritas, cursivas, código en línea y enlaces. Se genera como elementos React (nunca HTML crudo). Solo enlaces `http(s)`, `mailto` y rutas internas; los externos abren en pestaña nueva con `rel="noopener noreferrer"`.
- **Configuración**: `src/config.ts` → `DATASETS_URL`. Vacío: el botón "Bases de datos generales" aparece deshabilitado ("Próximamente"). Debajo, "Solicítala" lleva a `#contacto` con el motivo "Solicito una base de datos específica".

### Prerender y hosting
- `pnpm build` genera `dist/index.html`, `dist/newsletter/index.html` y `dist/newsletter/<slug>/index.html` (uno por entrega), cada uno con su `<title>`, meta description y `og:image` (la portada). Los enlaces directos funcionan en cualquier hosting estático sin reglas de reescritura; el contenido se ve sin JavaScript.
- Cada HTML lleva `data-path` en `#root`; el cliente solo hidrata si coincide con la ruta abierta (si un hosting sirve el HTML de otra página, renderiza desde cero en vez de fallar).
- `og:image` es relativa; si se define `SITE_URL` al hacer el build (p. ej. `SITE_URL=https://dominio.mx pnpm build`) se vuelve absoluta.
- **Regla de reescritura de respaldo (solo si el hosting la necesita):** si una URL de entrega que no se prerenderizó (por ejemplo una entrega publicada después del último build) debe cargar la aplicación, el hosting debe responder con `/index.html` y estado 200 a cualquier ruta que no sea un archivo. Si abre `/newsletter` sin barra final y el hosting no resuelve `newsletter/index.html`, activar "URLs limpias" / "trailing slash" o redirigir `/newsletter` → `/newsletter/`. No se configura para ningún proveedor.

### Cómo publicar en el Newsletter
1. **Crear el `.md`** en `src/content/newsletter/` con el nombre que será la URL (`2026-11-titulo-corto.md`). Copia `docs/newsletter-ejemplo/2026-11-entrega-de-ejemplo.md` como plantilla: frontmatter entre `---` con `titulo`, `fecha`, `resumen`, `imagen` y `alt` (y, si hace falta, `imagenes`, `enlaces`, `etiquetas`) y, debajo, el cuerpo en Markdown.
2. **Subir las imágenes** a `public/newsletter/` en WebP: portada 16:9 (p. ej. 1280×720) y galería 4:3 (p. ej. 1024×768). En el frontmatter se escriben como ruta (`/newsletter/portada.webp`) o URL completa, por si más adelante se mueven a otro servicio.
3. **Hacer build**: `pnpm build`. Revisa que no aparezca el bloque rojo "entregas NO se publicaron"; si aparece, corrige el archivo indicado.
4. **Publicar** el contenido de `dist/` en el hosting. Para previsualizar antes: `pnpm preview`.

Ejemplo completo con imágenes de muestra: `docs/newsletter-ejemplo/` (fuera de `src/`, no se publica).

## Ronda 7b — fluidez del scroll y transiciones de color

**Método.** Worktree en `b4c4eda` (cierre de la ronda 5) frente a HEAD; scroll automatizado con rueda (Playwright/Chromium, trace de Performance + `requestAnimationFrame`) a 1920×910 y 1366×768, apagando un sospechoso a la vez con CSS inyectado. Medición en Chromium *sin GPU* (rasterizado por software): sirve para comparar, no como FPS absolutos de un equipo real. Los cambios sin commit de `About.tsx` y `Research.tsx` no intervienen (no se tocaron).

**Hallazgos.**
1. **Scroll trabado = snap en escritorio.** Desde la ronda 6 todas las pantallas caben en el alto, así que `useSnapWhenFits` activaba `scroll-snap-type: y mandatory` (+ `scroll-snap-stop: always`) en todos los tamaños de escritorio; en `b4c4eda` a 1920×910 se quedaba desactivado. Con el snap, 8 pasos de rueda de 120 px terminaban en `scrollY = 0` (también con `proximity`); sin snap llegan a 960. Corrección: sin snap en escritorio (`useSnapOnSmallScreens`: `proximity` solo en táctil/pantallas pequeñas).
2. **`mix-blend-mode` sobre video a pantalla completa** (Investigación `screen`, Miembros `multiply`). Con el scroll avanzando: 1920×910 base ≈ 50 FPS y ~60 fotogramas > 50 ms; sin blend ≈ 75 FPS y 15. Corrección: el mezclado se hornea en el video (`scripts/bake-videos.sh`: `screen` sobre navy-800 y `multiply` sobre el tono de papel, con `lutrgb`) y el CSS usa solo `opacity` (`.rx-group__media`, `.team-group__media`). Aspecto equivalente (error de unos pocos niveles de color en las pantallas cuyo tono difiere del de referencia). Los originales siguen en el historial de git; para regenerar: `bash scripts/bake-videos.sh` (necesita ffmpeg y los `.mp4` sin tinte).
3. **Descartados con medición** (apagarlos no mejora, dentro del ruido): `filter: blur` (solo en la entrada; luego `filter: none`), `backdrop-filter`, capa de grano, ilustraciones SVG, `will-change` (no se usa) y listeners de scroll (todos `passive` y con `requestAnimationFrame`). Nunca hay más de un video en reproducción (`AmbientVideo.syncPlayback`).
4. **Transiciones de color.** No es una regresión: en `b4c4eda` ya eran un escalón (`linea-5 → equipo` sin degradado y `equipo → publicaciones` con rampa de un solo lado). Los degradados solo existían en los bordes con `data-prev`/`data-next`, y faltaban en la mitad de las fronteras. Corrección (`base.css`): variables `--prev-bg`/`--next-bg` para todos los tonos, degradado suavizado de `--blend` de alto en **ambos** lados de cada frontera hasta el mismo punto medio 50/50, y los bordes que faltaban (Investigación → Miembros, Miembros → Newsletter).

**Resultado (mismo equipo, scroll completo).** 1920×910: 28–50 → ≈73 FPS, fotogramas > 50 ms ≈ 60–100 → ≈25. 1366×768: ≈87 FPS, 3 fotogramas > 50 ms.

## Ronda 8 — Miembros: 17 integrantes

- *(Superado en la ronda 10.)* **Integrantes**: a los diez anteriores se suman Azul Mata, Bryant Pérez, Diana Maldonado, Diana Tapia, José Velarde, Samuel Flores y Sergio Cerpa. **José Velarde es una persona distinta del Dr. José Antonio Velarde Ruiz Velasco**: registros, archivos e iniciales separados.
- **Orden obligatorio de los primeros ocho** (indicación expresa, no reordenar): Urenda · Alvarado · Bocardo · Velarde Ruiz Velasco · Barrientos · Águila · Barba Franco · Carmona. *(Superado en la ronda 10: Fregoso y Pérez Cisneros no se publican; el orden definitivo de las 16 fichas está en la ronda 10.)* Después: Fregoso, Pérez Cisneros y los siete nuevos. El orden sale solo de `order` en `src/data/people.ts`.
- *(Superado en la ronda 10.)* **Pantallas**: `SCREEN_SIZES = [5, 4, 4, 4]` → `miembros-1` … `miembros-4`, con tonos alternos 100 / 200 / 100 / 200 (pares de contraste ya verificados; la última sigue en 200, así que la frontera con Newsletter no cambia). `paginate()` avisa en consola y añade pantallas de 4 si las cifras no cubren a todos, para que nadie desaparezca. `#miembros-1` sigue siendo el destino de la navegación.
- **Filas incompletas centradas**: `.team__grid` pasa de grid fija a `flex-wrap` centrado con `max-width` = `--cols` tarjetas + huecos (+1 px de tolerancia de redondeo). Mismo `--card-w`, mismos huecos y mismas columnas por punto de corte (1 / 2 / 3 / 5); solo cambia que una fila incompleta queda centrada en lugar de a la izquierda (también la tarjeta suelta en móvil).
- **Fotografías**: 13 originales de 800×1000 copiados sin modificar (SHA-256 idéntico al archivo recibido) a `public/images/people/<slug>.jpg`; variantes con `scripts/make-portrait.py` sin cambios (recorte automático centrado 5:8 = 625×1000, x 87..712; sin retoque, color ni desplazamientos). El ancho de 640 px se amplía un 2,4 % desde 625 px. Azul Mata conserva el encuadre recibido aunque el rostro queda algo a la izquierda (decisión expresa). `photo.position` no se usa en estas fotos: la variante ya es 5:8, igual que el marco, así que no tendría efecto. Los `.avif` no pasan por Git LFS (no están en `.gitattributes`, igual que los del Dr. Urenda).
- *(Superado en la ronda 10.)* **Iniciales**: quien comparte las dos letras lleva una tercera de su propio nombre: JJB (Barba Franco) / JRB (Barrientos), JAV (Velarde Ruiz Velasco) / JV (José Velarde).
- *(Superado en la ronda 10.)* **Sin foto**: Fregoso (el retrato heredado `portrait-pending-01.jpg` no se asigna: identidad sin confirmar), Pérez Cisneros y Barba Franco. `portrait-pending-03.jpg` queda sin uso.
- **QA**: `scripts/qa/check-one-view.mjs` recorre ahora todas las pantallas `.team-screen` antes de comprobar que cargan los retratos (son `loading="lazy"`).

## Ronda 9 — Directorio de colaboradores desde el Excel

- *(Superado en la ronda 10.)* **Fuente**: `Directorio Colaboradores LAMBDA.xlsx`, hoja «Investigadores» (única hoja): 27 personas con nombre (filas 3–30; la 20 está vacía). No se usó información externa.
- *(Superado en la ronda 10.)* **Fichas: 28** = los 17 de la ronda 8 (mismo orden) + 11 personas del Excel sin correspondencia, en su orden de aparición (Licea, García Chan, Valdivia, Aranguren, Sánchez, Rendon, López Ríos, Edgar, Elizabeth, Ramses, Velarde Chavez). Paginación `SCREEN_SIZES = [5, 5, 5, 5, 4, 4]` (6 pantallas, tonos 100/200 alternos; la última sigue en 200).
- **Correspondencias confirmadas por el usuario** (se muestra el nombre completo del Excel y se conserva la foto): Bryant Pérez → Dr. Bryan Eduardo Pérez Espitia; Diana Maldonado → Dr. Diana Laura Maldonado Suarez; Diana Tapia → Dra. Diana Karen Tapia Calderon; Samuel Flores → Lic. Samuel Francisco Flores Higuera; Azul Mata → Dra. Azul Esperanza Mata Villafan; Sergio Cerpa → Dr. Sergio Cerpa Cruz.
- *(Superado en la ronda 10.)* **Identidad por aclarar**: José Velarde (ficha 15) y Dr. Jose Antonio Velarde Chavez (ficha 28) **no se fusionan**; la ficha 28 no recibe ninguna foto. Ambos son distintos del Dr. José Antonio Velarde Ruiz Velasco (ficha 4).
- *(Superado en la ronda 10.)* **Sin foto ni cargo por indicación expresa** hasta consultar sus datos: Dr. José Antonio Velarde Ruiz Velasco (pierde «Comité Académico»; conserva su afiliación) y José Velarde. Sus fotos (`jose-antonio-velarde*`, `jose-velarde*`) siguen en disco, sin usar.
- *(Superado en la ronda 10.)* **Ficha**: foto o iniciales · grado y nombre (tal cual del Excel, sin espacios sobrantes) · cargo (solo los ya confirmados en el proyecto) · especialidad (columna «Especialidad / experticia», traducida al español) · institución (tal cual del Excel: «CUCEI», «H. Civil», «H. Civil/CUCS»; se conservan las afiliaciones más completas que ya tenían Barba Franco, Pérez Cisneros, Barrientos y Velarde Ruiz Velasco). No se muestran nivel SNI, «Pasante»/«Adscrito»/«Candidato» ni líneas de investigación. Cada línea solo se pinta si hay dato.
- **Iniciales que se distinguen**: INA (Aranguren) frente a IA (Alvarado); JVC (Velarde Chavez) frente a JAV y JV; Ed / El / Ra para Edgar, Elizabeth y Ramses (solo nombre de pila en el Excel).

### Encuadres individuales

- **Azul Mata** (autorizado expresamente): el recorte centrado dejaba el rostro a la izquierda. `scripts/make-portrait-offset.py` (mismos anchos, formatos y calidad que `make-portrait.py`, que no se modifica) toma la ventana 5:8 desde x = 18 en lugar de 87: `python3 scripts/make-portrait-offset.py public/images/people/azul-mata.jpg 18`. La cabeza (x 80–585 en el original) queda con ~60 px de margen a cada lado. El original `azul-mata.jpg` no cambia; solo sus 15 variantes. Sin retoque, filtros ni cambios de color.

## Ronda 10 — Miembros: resultado definitivo (16 integrantes)

**Decisión definitiva**: la sección Miembros queda exactamente como está en el código. No se amplía a 17 (ronda 8) ni a 28 (ronda 9). Esta ronda sustituye las viñetas marcadas como «Superado en la ronda 10» en las rondas 8 y 9, que se conservan como historial.

- **Fuente**: «Directorio de Colaboradores.xlsx», hoja «Directorio_Colaboradores». El archivo no se versiona.
- **Paginación**: `SCREEN_SIZES = [5, 5, 3, 3]` → `miembros-1` … `miembros-4` (tonos 100 / 200 / 100 / 200). Pantallas 1–2: las 10 personas con «Rol en el Laboratorio»; pantallas 3–4: las 6 sin cargo. Ninguna pantalla mezcla los dos grupos. `#miembros-1` sigue siendo el destino de la navegación.
- **16 fichas, en este orden** (el orden sale solo de `order` en `src/data/people.ts`; los ocho primeros mantienen el orden obligatorio):
  1. Dr. Ernesto Urenda Cázares — Jefe de Laboratorio — foto
  2. M. Israel Alonso Alvarado López — Secretario de Laboratorio — foto
  3. Dra. Miriam Bocardo Gaspar — Comité Científico — foto
  4. Dr. José Antonio Velarde Ruiz Velasco — Comité Científico — foto
  5. Dr. José Roberto Barrientos Ávalos — Comité Científico — foto
  6. Lic. Ricardo Águila Gómez — Coordinador de Vinculación y Financiamiento — foto
  7. Dr. José de Jesús Barba Franco — Coordinador Técnico e Infraestructura — iniciales (JJB)
  8. M. Felipe de Jesús Carmona Moreno — Coordinador de Datos y Código — foto
  9. Dr. Sergio Cerpa Cruz — Comité Científico — foto
  10. Dra. Itzel Niasandiu Aranguren Navarro — Comité Científico — iniciales (INA)
  11. Dra. Azul Esperanza Mata Villafan — foto
  12. Dr. Bryan Eduardo Pérez Espitia — foto
  13. Dra. Diana Laura Maldonado Suárez — foto
  14. Dra. Diana Karen Tapia Calderón — foto
  15. Dr. José Antonio Velarde Chávez — foto
  16. Lic. Samuel Francisco Flores Higuera — foto
- **Fotografías: 14**: la foto oficial del Dr. Urenda y los 13 retratos de `public/images/people/` (`azul-mata`, `bryant-perez`, `diana-maldonado`, `diana-tapia`, `felipe-carmona`, `israel-alvarado`, `jose-antonio-velarde`, `jose-velarde`, `miriam-bocardo`, `ricardo-aguila`, `roberto-barrientos`, `samuel-flores`, `sergio-cerpa`; original + 160/240/320/480/640 en jpg, webp y avif). **2 fichas con iniciales**: Barba Franco (JJB) y Aranguren (INA).
- **Ficha visible**: foto o iniciales · grado y nombre · cargo (solo fichas 1–10) · institución. La especialidad no se muestra en ninguna ficha; se conserva en `src/data/people-notes.ts`.
- **Identidades (sustituye a la ronda 9)**: la ficha 15 es el Dr. José Antonio Velarde Chávez y usa la foto `jose-velarde` (la antigua ficha «José Velarde»). El Dr. José Antonio Velarde Ruiz Velasco (ficha 4) es otra persona: conserva su foto `jose-antonio-velarde` y el cargo «Comité Científico». No fusionar estos dos registros ni intercambiar sus fotos.
- **Sin publicar (`NOT_SHOWN`, 11 personas)**: Fregoso, Pérez Cisneros, Licea, García Chan, Valdivia, Sánchez, Rendon, López Ríos, Edgar, Elizabeth y Ramses. Sus datos se conservan en `src/data/people-notes.ts` (`NOT_SHOWN`), fuera del bundle público.
- **Retratos del pull del 8 de diciembre (`f8d68d5`) sin uso**: `emilia-fregoso-becerra*` y `jose-barba-franco*` (10 archivos, solo jpg) siguen en el repositorio, sin referencias, por si esas personas vuelven a publicarse (Fregoso no se publica; Barba Franco se muestra con iniciales). Se eliminaron `israel-alonso-alvarado*`, `felipe-carmona-moreno*` y `miriam-bocardo-gaspar*` (20 archivos), sustituidos por los retratos de la ronda 8. `Team.tsx` ya no necesita `jpgOnly`, porque todos los retratos usados tienen variantes avif/webp.
