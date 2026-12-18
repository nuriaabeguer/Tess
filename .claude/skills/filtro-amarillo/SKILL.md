---
name: filtro-amarillo
description: Aplicar el filtro amarillo de Tess a los objetos. Usar en el hero, el fondo del test y el hover de las tarjetas de perfil.
---

# Filtro amarillo

Los objetos se ven como una tinta amarilla sobre el fondo claro.

## Cómo está hecho en Figma

1. Imagen del objeto con fondo transparente, sin saturación y con ajustes propios de exposición, contraste, luces y sombras.
2. Capa `#FCF496` encima, al 100 %, en modo *Lighten*.
3. Fondo `#FDFBF9`.

## Cómo se hace en la web

1. La imagen se exporta de Figma ya en blanco y negro y con sus ajustes. CSS no tiene equivalentes exactos para exposición, luces y sombras.
2. El contenedor lleva el fondo `#FDFBF9` e `isolation: isolate`, para que la mezcla no afecte al resto de la página.
3. La capa de color va encima de la imagen:

```css
.filtro {
  position: relative;
  isolation: isolate;
  background: #FDFBF9;
}

.filtro::after {
  content: "";
  position: absolute;
  inset: 0;
  background: #FCF496;
  mix-blend-mode: lighten;
  pointer-events: none;
}
```

El fondo claro no se tiñe, porque *Lighten* conserva el valor más claro de cada canal y `#FDFBF9` ya lo es frente a `#FCF496`.

## Comprobaciones

- [ ] El resultado coincide con Figma, sobre todo en las luces.
- [ ] El fondo alrededor del objeto sigue siendo `#FDFBF9`.
- [ ] El texto queda por encima de la capa y no se tiñe.
- [ ] Las animaciones de los objetos no rompen la mezcla, también en Safari.
