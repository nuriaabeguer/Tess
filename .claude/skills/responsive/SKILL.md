---
name: responsive
description: Adaptar y comprobar Tess en todos los tamaños de pantalla. Usar al maquetar una página y al revisarla.
---

# Responsive a detalle

Figma solo tiene escritorio (1440 px). El resto se adapta con los mismos elementos: se apilan columnas y se ajustan medidas, sin añadir ni quitar contenido.

## Tamaños que se prueban

| Dispositivo | Ancho × alto |
|---|---|
| Móvil pequeño | 320 × 568 |
| Móvil | 375 × 812 |
| Móvil horizontal | 812 × 375 |
| Tablet | 768 × 1024 |
| Portátil | 1280 × 720 |
| Diseño | 1440 × 1024 |
| Pantalla grande | 1920 × 1080 |
| Pantalla muy grande | 2560 × 1440 |

## Lo que suele fallar

- [ ] No hay desplazamiento horizontal en ningún tamaño.
- [ ] Los títulos no se cortan ni dejan palabras largas fuera («POSIBILIDADES», «MATASUEGRAS», «RECLAMACIONES»).
- [ ] El texto justificado no deja huecos grandes en móvil. Si los deja, se alinea a la izquierda.
- [ ] El texto corrido no baja de 16 px.
- [ ] Los campos de formulario tienen 16 px o más, para que iOS no haga zoom.
- [ ] Los elementos táctiles miden 44 × 44 px como mínimo, salvo las 7 casillas a 320 px, que se quedan en 40 × 44.
- [ ] La altura completa usa `svh` o `dvh`, no solo `vh`.
- [ ] Las preguntas caben en horizontal sin tapar el header ni el pie.
- [ ] Los objetos del fondo no dificultan la lectura.
- [ ] Los post-its girados no se salen de la pantalla.
- [ ] Las imágenes no se deforman y reservan su espacio al cargar.
- [ ] Lo que depende del hover tiene alternativa en pantallas táctiles.
- [ ] En pantallas muy grandes, los fondos ocupan todo el ancho y el contenido tiene un máximo.
- [ ] Con el texto del navegador al 200 % se sigue pudiendo usar.

## Decisiones tomadas

- **Galería en móvil:** dos columnas, sin los huecos vacíos de escritorio.
- **Tarjetas en móvil:** imagen a color; al tocarlas se abre el perfil.
- **Maniquí y extintor en móvil:** se activan al aparecer en pantalla.
- **Caracol en móvil:** camina hacia donde se toca.
