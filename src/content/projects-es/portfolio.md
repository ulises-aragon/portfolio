---
title: "Este portafolio"
summary: "El sitio en el que estás: un sitio estático hecho con Astro en inglés y español, con proyectos tipados, videos alojados en Cloudflare R2 y un sistema solar hecho con CSS."
coverAlt: "La portada del portafolio: el título y una línea de terminal que escribe sola junto a un planeta con la rata dentro, rodeado de íconos de habilidades"
tags: [Astro, TypeScript, CSS, Cloudflare]
---

El sitio en el que estás. Es un sitio estático hecho con Astro: cada página es HTML puro generado al compilar, con unos pocos scripts pequeños para las partes que se mueven. Lo sirve Cloudflare, y sus videos y capturas viven en un bucket de R2 con su propio subdominio.

## Los proyectos son contenido tipado

Cada proyecto es un archivo Markdown cuyos metadatos se validan contra un esquema, así que un resumen faltante o un campo mal escrito rompe la compilación en lugar de aparecer roto en la página. La galería es parte de ese esquema: clips, capturas y GIFs, cada uno con su texto alternativo.

```ts
media: z
  .array(
    z.object({
      src: z.string(),
      alt: z.string(),
      caption: z.string().optional(),
      poster: z.string().optional(),
      // a short silent clip that plays on a loop like a GIF while it is on screen
      loop: z.boolean().default(false),
      width: z.number().optional(),
      height: z.number().optional(),
    }),
  )
  .default([]),
```

## Medios en R2

Los videos son demasiado pesados para los archivos del sitio, así que viven en un bucket de Cloudflare R2 servido en `media.ulisesaragon.dev`. Un proyecto solo nombra la ruta, y una función la convierte en un enlace completo:

```ts
export function mediaUrl(src?: string) {
  if (!src) return src;
  return /^(https?:)?\/\//.test(src) || src.startsWith('/') ? src : `${site.media}/${src}`;
}
```

Antes de subirlo, cada clip se comprime a 720p en H.264 con su índice al principio, así empieza a reproducirse antes de terminar de descargarse, y los GIFs se convierten en MP4 en bucle que pesan una fracción. Un video de gameplay de tres minutos pasó de 137 MB a 2.5 MB.

## El sistema solar es CSS

Los planetas de la portada no usan WebGL. La órbita es un plano inclinado hacia atrás en 3D. Cada planeta va en un brazo que gira alrededor del centro, mientras el planeta gira en sentido contrario, así su ícono siempre te mira de frente:

```css
.orbit__arm { transform: rotateZ(var(--a)); animation: orbit-arm var(--dur) linear infinite; }

@keyframes orbit-face {
  from { transform: translateX(calc(var(--size) * var(--r))) rotateZ(calc(-1 * var(--a))) rotateX(calc(-1 * var(--tilt-x))) rotateZ(calc(-1 * var(--tilt-z))); }
  to { transform: translateX(calc(var(--size) * var(--r))) rotateZ(calc(-1 * var(--a) - 360deg)) rotateX(calc(-1 * var(--tilt-x))) rotateZ(calc(-1 * var(--tilt-z))); }
}
```

## Animaciones que puedes detener

Todo lo que se mueve se puede pausar: un solo botón detiene la órbita, la rata y la línea de terminal. Con el movimiento reducido activado en el sistema, nada empieza: los clips en bucle muestran controles de video normales, y Subaru en el pie de página es una imagen fija.
