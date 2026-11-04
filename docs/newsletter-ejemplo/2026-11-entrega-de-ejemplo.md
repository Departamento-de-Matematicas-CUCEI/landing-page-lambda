---
titulo: Entrega de ejemplo del Newsletter
fecha: 2026-11-03
resumen: Entrega de muestra que ilustra el formato de los archivos del Newsletter de LAMBDA. No es contenido real; sustitúyela antes de publicar.
imagen: /newsletter/ejemplo-portada.webp
alt: Imagen de muestra con un degradado azul marino y una curva luminosa
imagenes:
  - src: /newsletter/ejemplo-galeria-1.webp
    alt: Primera imagen de muestra de la galería, con degradado azul y una malla de puntos
  - src: /newsletter/ejemplo-galeria-2.webp
    alt: Segunda imagen de muestra de la galería, con degradado azul y líneas curvas
enlaces:
  - texto: DOI de ejemplo
    url: https://doi.org/10.0000/ejemplo
  - texto: Documento PDF de ejemplo
    url: https://example.org/ejemplo.pdf
  - texto: Escribir al laboratorio
    url: /?motivo=articulo#contacto
etiquetas: [Ejemplo, Formato]
---

Este texto es el **cuerpo** de la entrega y está escrito en Markdown. Se muestra en la página de detalle, debajo de la portada, la fecha y el título.

## Qué se puede escribir

Los párrafos admiten *cursivas*, **negritas**, `código en línea` y [enlaces externos](https://example.org), que se abren en una pestaña nueva. También se puede enlazar a [otra sección del sitio](/newsletter).

Las listas con viñetas funcionan así:

- Una idea corta.
- Otra idea, un poco más larga, para ver cómo se comporta el texto justificado cuando una línea ocupa más de un renglón en pantallas angostas.
- Una tercera idea.

Y las listas numeradas así:

1. Crear el archivo `.md` en `src/content/newsletter/`.
2. Subir las imágenes a `public/newsletter/`.
3. Ejecutar el build y publicar.

### Citas e imágenes

> Una cita se escribe con el signo mayor que al inicio de cada línea y se muestra con una línea lateral.

Una imagen sola en su propio párrafo se muestra como figura, con su descripción debajo:

![Imagen de muestra dentro del cuerpo de la entrega](/newsletter/ejemplo-galeria-1.webp)

---

Después de la línea horizontal termina el cuerpo; la galería y los enlaces del frontmatter se muestran automáticamente al final de la página.
