---
name: figma-a-web
description: Pasar una pantalla de Figma de Tess a HTML y CSS. Usar al crear o ajustar cualquier página o componente.
---

# De Figma a web

Figma es la fuente de verdad para el diseño y los textos. Página «Proyecto IA», diseñada a 1440 px.

## Pasos

1. Mirar la pantalla completa y después cada sección con sus medidas.
2. Comprobar en `README.md`, en «Cambios respecto a Figma» y «Comportamientos acordados», si algo se hace distinto.
3. Exportar las imágenes a `media/`, con nombres en minúsculas y sin espacios (`cono.webp`).
4. Escribir la estructura, después los estilos y al final los estados.
5. Comparar con Figma a 1440 px antes de darlo por terminado.

## Ajustes habituales

| En Figma | En la web |
|---|---|
| Palabras sueltas repartidas a lo ancho (títulos) | Un solo título, con el reparto hecho en CSS, para que se lea y se seleccione bien |
| Posiciones absolutas | Flex o grid; absoluto solo para objetos del fondo, post-its y caracol |
| Frames duplicados del hero | Una sola versión |
| Textos en mayúsculas | `text-transform: uppercase` |
| Medidas fijas en px | Medidas relativas o `clamp()` |
| Colores | Variables CSS: `#FDFBF9`, `#1C1C1C`, `#FCF496`, `#686852` |

## No hacer

- Usar capturas de Figma como si fueran contenido.
- Enlazar imágenes desde servidores de Figma: los enlaces caducan.
- Inventar lo que falte: se pregunta y se anota en `PLAN.md`.
