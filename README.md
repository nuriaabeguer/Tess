# TESS

**Un test de personalidad un poco diferente.**

Tess es una web interactiva inspirada en las 16 personalidades (MBTI). Tras 20 preguntas, te asigna uno de los 16 perfiles posibles, y cada perfil es un objeto cotidiano: desde un cono de tráfico hasta un pollo de goma.

El tono es irónico y absurdo, con curiosidades y una estética de archivo.

> **Estado:** web terminada.

- **Web publicada:** [tess-nine-psi.vercel.app](https://tess-nine-psi.vercel.app)
- **Repositorio:** [github.com/nuriaabeguer/Tess](https://github.com/nuriaabeguer/Tess)
- **Diseño:** [Figma, página «Proyecto IA»](https://www.figma.com/design/q7Jb5ZCGWSkI0xQBkMmBUg/PEC-06---IA?node-id=41-1190)
- **Historial, fases y pendientes:** [PLAN.md](PLAN.md)
- **Agentes:** [.claude/agents](.claude/agents)
- **Skills:** [.claude/skills](.claude/skills)
- **Proyecto manual:** [Archie](https://archie-sigma-bay.vercel.app) ([comparación](#comparación-con-el-proyecto-manual))

## Tecnología

- HTML, CSS y JavaScript vanilla.
- Sin librerías ni frameworks. La web no carga código, tipografías ni imágenes de otros servidores.
- Responsive: de móviles a pantallas grandes.

## Estructura

```
Tess/
├── index.html         Inicio
├── test.html          Test
├── resultado.html     Plantilla común de los 16 perfiles
├── resultados.html    Todos los resultados
├── about.html         About
├── css/
│   └── index.css
├── js/
│   ├── index.js       Comportamiento de todas las páginas, también el post-it de la fuga
│   ├── test.js        Lógica del test: cálculo, progreso y descarte de objetos
│   ├── trituradora.js  Trituradora de la hoja de reclamaciones
│   ├── confeti.js     Confeti del resultado
│   ├── compartir.js   Tarjeta para compartir y su popup
│   ├── cursor.js      Cursor con ficha, que se duerme si nadie lo mueve
│   ├── sala.js        Sala de los 16 objetos de Inicio, con profundidad
│   ├── personajes.js  Maniquí, Miguel Ángel, caracol de About y gnomo
│   ├── perfiles.js    Textos, imágenes y posiciones de los 16 perfiles
│   └── preguntas.js   Preguntas y comentarios del test
├── fonts/
├── media/             Imágenes en WebP (las gris-* son para el filtro) y el sonido;
│                      en sala/, los recortes de la sala de Inicio y su fondo vacío
├── .claude/
│   ├── agents/        Definición de los agentes
│   └── skills/        Definición de los ajustes
├── .gitattributes
├── .gitignore
├── PLAN.md            Historial del proyecto
└── README.md
```

## Páginas

| Página | Contenido |
|---|---|
| Pantalla de carga | Porcentaje con el caracol |
| Inicio | Hero con acceso al test, presentación, resultados y proyecto |
| Test | Una pregunta por pantalla, con un comentario tras cada bloque |
| Resultado | Una página por perfil (16) |
| Todos los resultados | Galería con los 16 perfiles |
| About | Historia del proyecto y relación con Archie |

El footer, con el formulario de recomendaciones, aparece en todas las páginas excepto en la carga y el test, que tienen una versión reducida.

## Cómo funciona el test

### Recorrido

1. El usuario responde 5 preguntas de un bloque. Al pulsar una casilla, avanza a la siguiente. No hay botón de volver. Con el teclado, las flechas recorren las casillas y se confirma con Intro o Espacio.
2. Al terminar el bloque se decide una letra, aparece el comentario de esa letra y, al terminar, se descartan objetos del fondo.
3. Se repite con los cuatro bloques.
4. Se borra el último comentario, salen los dos objetos que quedaban y el amarillo sube desde abajo, como una carpeta que se cierra sobre el caso. Sobre él se escribe el mensaje previo al resultado.
5. Se muestra el perfil formado por las cuatro letras.

Los comentarios y la pantalla amarilla pasan solos, sin clics, con tiempo para leerlos con calma.

### Puntuación

Cada pregunta tiene 7 casillas, de «Nada» (izquierda) a «Mucho» (derecha), con un «No sé» en el centro:

| Casilla | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Valor | −3 | −2 | −1 | 0 | +1 | +2 | +3 |

- Cada pregunta apunta a una letra. Un valor positivo suma a esa letra; uno negativo, a la contraria.
- Gana la letra con más puntos del bloque.
- Si hay empate, decide la pregunta clave del bloque. Si en esa se ha respondido «No sé», decide la primera que no lo sea. Con «No sé» en todo el bloque, sale I, N, F o P.
- Encima de cada pregunta se ve por cuál se va: «1 / 20».
- La puntuación no se muestra al usuario. Tampoco hay porcentajes ni compatibilidades.

### Preguntas

| Nº | Pregunta | «Mucho» suma a |
|---:|---|:---:|
| | **Bloque 1: energía social (E / I)** | |
| 1 | ¿Cuánto disfrutas al socializar con gente nueva? | E |
| 2 | ¿Necesitas estar a solas para recuperar energía? | I (clave) |
| 3 | ¿Disfrutas participando en conversaciones de grupo? | E |
| 4 | ¿Prefieres un plan tranquilo a una fiesta? | I |
| 5 | ¿Sueles dar el primer paso para conocer a alguien? | E |
| | **Bloque 2: forma de percibir (S / N)** | |
| 6 | ¿Confías más en la experiencia que en la intuición? | S |
| 7 | ¿Te pierdes a menudo imaginando posibilidades? | N |
| 8 | ¿Te aburren las conversaciones muy teóricas? | S |
| 9 | ¿Te atraen más las ideas que los hechos? | N (clave) |
| 10 | ¿Tiendes a buscar segundas lecturas? | N |
| | **Bloque 3: forma de decidir (T / F)** | |
| 11 | ¿Te guías más por lo que sientes que por los datos? | F (clave) |
| 12 | ¿Te afectan mucho las emociones de los demás? | F |
| 13 | ¿Te incomoda que alguien llore delante de ti? | T |
| 14 | ¿Te emocionan las historias de desconocidos? | F |
| 15 | ¿Valoras más la eficacia que el buen ambiente? | T |
| | **Bloque 4: organización y flexibilidad (J / P)** | |
| 16 | ¿Prefieres organizar tus planes con antelación? | J (clave) |
| 17 | ¿Dejas las cosas para el último momento? | P |
| 18 | ¿Te gusta improvisar sobre la marcha? | P |
| 19 | ¿Te relaja terminar las tareas antes de descansar? | J |
| 20 | ¿Te agobian los horarios muy cerrados? | P |

### Descarte de objetos en el fondo

El fondo del test muestra los 16 objetos. Al cerrar cada bloque desaparecen los que ya no son posibles según la letra ganadora:

| Preguntas | Objetos visibles |
|---|---:|
| 1-5 | 16 |
| 6-10 | 8 |
| 11-15 | 4 |
| 16-20 | 2 |

Los descartados salen de la pantalla y los que quedan se redistribuyen por el fondo. En Figma las cantidades son 16, 12, 8 y 4, pero son orientativas: manda el descarte real.

## Los 16 perfiles

| Analistas | Diplomáticos | Centinelas | Exploradores |
|---|---|---|---|
| INTJ: Cono de tráfico | INFJ: Bola de nieve | ISTJ: Caja fuerte | ISTP: Pato de goma |
| INTP: Huevo duro | INFP: Globo de helio (unicornio) | ISFJ: Salvavidas | ISFP: Gnomo de jardín |
| ENTJ: Extintor | ENFJ: Megáfono | ESTJ: Llave inglesa | ESTP: Pollo de goma |
| ENTP: Mono con platillos | ENFP: Matasuegras | ESFJ: Teléfono rojo | ESFP: Piña |

En cada resultado, «Resultados relacionados» muestra los otros tres perfiles de su grupo.

## Diseño

**Figma es la fuente de verdad** para el diseño y los textos (página «Proyecto IA», diseñada a 1440 px).

### Colores

| Color | Hex |
|---|---|
| Blanco roto | `#FDFBF9` |
| Negro | `#1C1C1C` |
| Amarillo | `#FCF496` |
| Verde oliva | `#686852` |

### Tipografías

- **IBM Plex Mono** (Regular, Medium y Bold), de [Google Fonts](https://fonts.google.com/specimen/IBM+Plex+Mono).
- **Overused Grotesk** (variable, pesos 200-900), de [RandomMaerks](https://github.com/RandomMaerks/Overused-Grotesk).

Las dos están en `fonts/`, en `.woff2` y con su licencia (SIL Open Font License).

### Filtro amarillo de las imágenes

Imágenes en blanco y negro con una capa `#FCF496` encima en modo *Lighten* (`mix-blend-mode: lighten`). Los ajustes de exposición, luces y sombras de Figma no tienen equivalente exacto en CSS, así que las imágenes en blanco y negro se guardan con esos ajustes ya aplicados.

Se usa en el hero de inicio, en el fondo del test y en el hover de las tarjetas de perfil.

### Responsive

Figma solo tiene versión de escritorio. El resto de tamaños se adaptan con los mismos elementos: se apilan columnas y se ajustan medidas. Lo único que se añade es el menú de móvil, porque los enlaces del header no cabían bien en una línea.

## Comportamientos acordados

- **Formularios:** validan los campos y simulan el envío. No mandan datos a ningún sitio. Al enviar una recomendación: «Recomendación archivada. Quizá la leamos.»
- **Campo «Fuente»:** solo en el formulario del footer. Pide una URL o algo que fundamente lo que se escribe. Es opcional y responde con alguna broma según lo que se ponga o si se deja vacío.
- **Progreso del test:** se guarda en el navegador. Si se recarga la página o falla la conexión, continúa donde estaba.
- **Perfil abierto desde la galería o desde los relacionados:** usa la misma página, pero el título es «Un cono de tráfico» en lugar de «¡Eres un cono de tráfico!», el botón es «Hacer test» en lugar de «Compartir resultado» y no aparecen la hoja de reclamaciones, el sello, el confeti ni el sonido.
- **Estados de botones, enlaces y campos:** como en [Archie](https://archie-sigma-bay.vercel.app). Botones y enlaces bajan la opacidad a 0,7 con el hover y a 0,6 al pulsar, con transición suave y contorno visible con el teclado. En los campos, la línea inferior se vuelve amarilla al escribir.
- **Galería en móvil:** dos columnas, sin los huecos vacíos del diseño de escritorio.
- **Pantallas muy grandes:** los fondos ocupan todo el ancho y el contenido tiene un ancho máximo.
- **Enlaces del footer:** «Hacer test», «Resultados», «About Tess» e «Instagram» llevan una flecha que apunta arriba a la derecha, como los del footer de Archie. Está dibujada con CSS, sin librería de iconos.
- **Favicon:** el caracol sobre fondo amarillo.
- **Al compartir el enlace:** sale la imagen del caracol sobre TESS, diseñada en Figma, con el título y la descripción de cada página (metadatos Open Graph y de X, como en Archie).
- **Compartir resultado:** abre un popup con una tarjeta vertical para compartir, al estilo del Wrapped de Spotify, con el objeto y la frase «Tras un riguroso análisis, se confirma que soy un pato de goma» (cambia según el perfil). En móvil se comparte como imagen; en ordenador se descarga. La tarjeta se dibuja en un `canvas` de 1080 × 1920 px a partir de una sola plantilla de Figma, con confeti que cae al abrirla y que también sale en la imagen. Para descargarla, la web tiene que estar publicada o en un servidor local: si se abre el HTML directamente, el navegador no lo permite y el botón no aparece.
- **Hover de las tarjetas de perfil:** en reposo se ve el objeto a color. Al pasar el ratón se activa el filtro amarillo y aparecen el número («Personalidad Nº 01») y el nombre («Un cono de tráfico»). Funciona igual en «Todos los resultados» y en «Resultados relacionados». Cada tarjeta enlaza a la página de su perfil. En móvil no hay hover: se ve la imagen a color y al tocarla se abre el perfil.

## Detalles con personalidad

Tess nunca se ríe: se comporta como una institución muy seria que ha concluido que eres un pato de goma.

- **Reclamación desestimada:** al enviar la hoja de reclamaciones, pasa por la trituradora y a los 3 segundos llega la respuesta: «Su reclamación ha sido estudiada con detenimiento. Desestimada.»
- **Porcentaje que duda:** en la carga, el número sube hasta 78 %, baja a 77 % y sigue. Ocurre dentro de los 2 segundos previstos, sin alargar la espera.
- **Caracol inspector:** si el usuario tarda unos 6 segundos en responder una pregunta, el caracol cruza despacio la pantalla, se para, le mira y se va. Sale dos veces por test como mucho: la primera de izquierda a derecha y la segunda, al revés. Entre una y otra pasan al menos 5 preguntas. Se puede responder mientras tanto.
- **Sala de espera:** antes de la primera pregunta se da un turno: «Su número: 847. Atendiendo al: 846». A los 2 segundos avanza y empieza el test. El número es el mismo durante toda la visita (también sale en la ficha del cursor y en el sello) y no hay cola si el test está a medias.
- **Informe del caracol:** en el borde del footer camina un caracol y debajo se lee «Durante su visita, el caracol ha recorrido 14 cm.» El dato es cierto: avanza 1 mm por segundo, como uno de verdad, y cuenta toda la visita aunque se cambie de página. Si el ratón se posa encima, se para y mira.
- **El gnomo te sigue:** asoma una vez en cada página, siempre en un sitio distinto: sobre el amarillo en Inicio, detrás de una tarjeta en Resultados, tumbado por el lateral en About y boca abajo en la página del perfil. Si se acerca el ratón, o se toca en móvil, se esconde y no vuelve hasta la página siguiente. En el test no sale.
- **Cursor con ficha:** la flecha lleva una etiqueta, «Usuario Nº 847», siempre pegada. Sobre los enlaces y botones se convierte en una mano con el mismo dibujo. Si nadie la mueve en 4 segundos se tumba, suelta zetas y la etiqueta dice «Inactivo. Se hará constar.» Solo con ratón. En los campos de texto y con movimiento reducido se queda el cursor normal, y en la tarjeta de compartir no lleva etiqueta.
- **Título de la pestaña:** si el usuario se va a otra pestaña a mitad del test, la de Tess dice «Su caso sigue abierto»; al volver, recupera su título. Con el resultado dice, por ejemplo, «Pato de goma (confirmado)».
- **Intento de fuga:** si el ratón sale por arriba, como para cerrar la pestaña, aparece un post-it: «¿Ya se va? El caracol aún no ha terminado su informe.» Una vez por visita. Al volver el ratón, se despega a los pocos segundos. Solo con ratón.
- **Subrayado fluorescente:** el texto seleccionado se marca en amarillo en lugar del azul del navegador. Sobre los fondos amarillos, en verde.
- **Sello de expediente:** al salir el resultado cae, encima del título, un sello de «CASO CERRADO» con el número del usuario como número de expediente. Con el golpe salta el confeti. Al recargar, el sello sigue puesto con el mismo número.

## Animaciones

Todas en CSS y JavaScript vanilla.

- **Pantalla de carga:** el caracol avanza hacia la derecha sobre el número mientras sube el porcentaje. Al llegar al 100 % mira al usuario. Sigue la carga real, con una duración mínima de unos 2 segundos. Solo sale al entrar en la web.
- **Objetos flotantes:** suben y bajan en bucle de forma sutil, cada uno a su ritmo. En el hero de inicio y en las preguntas del test. Durante los comentarios se frenan poco a poco y solo se mueven si el ratón los empuja.
- **Empuje del ratón:** al pasar cerca, el ratón aparta un poco los objetos, que vuelven a su sitio. En Inicio y en el test, también durante los comentarios. No en pantallas táctiles.
- **Parallax:** con el scroll, los objetos de Inicio se mueven cada uno a su velocidad y con retraso: se quedan atrás y luego alcanzan a la página. Los post-its de los resultados («Dato de archivo») y de About hacen lo mismo respecto al texto.
- **Descarte de objetos:** cuando el comentario termina, los descartados salen de la pantalla y todos los demás cambian de posición, además de levitar. Cada uno sigue su propia trayectoria, con giros leves y pequeños desfases: dinámico y un poco caótico, pero sin excesos. Al llegar a su sitio, vuelven a flotar.
- **Carpeta amarilla (final del test):** se borra el último comentario, salen los objetos que quedaban y el amarillo sube desde abajo, como una carpeta que se cierra sobre el caso. Con movimiento reducido, la pantalla amarilla sale directamente.
- **Subida desde el footer (inicio):** al pulsar el logo de TESS del footer, la página sube hasta arriba con un scroll suave, que arranca y frena despacio, en lugar de saltar de golpe. Si se mueve la rueda o se toca la pantalla, se para. En las demás páginas el logo lleva a Inicio, y con movimiento reducido sube sin animación.
- **Comentarios y pantalla amarilla:** efecto máquina de escribir, con cursor de texto.
- **Confeti:** al llegar al resultado tras hacer el test, dos cañones lo disparan una vez desde las esquinas de abajo y luego cae. No sale al abrir un perfil desde la galería ni al recargar. Usa los colores de Tess. El tamaño de referencia es el de un portátil de 14 pulgadas: en móvil los papeles no se encogen, y en pantallas grandes crecen un poco y salen más, para que siempre llenen la pantalla.
- **Sonido del confeti:** un matasuegras que suena una vez junto con el confeti, de menos de 1 segundo y a medio volumen. Si el navegador bloquea el audio, el confeti sale igual, sin sonido. Es lo que pasa en Safari: solo deja sonar un audio si se ha tocado esa misma página, y el último clic se hace en el test, antes de abrir el resultado. Chrome sí lo reproduce. Con movimiento reducido no hay ni confeti ni sonido. El archivo original es de Universfield, descargado de [Pixabay](https://pixabay.com).
- **Sala de los 16 objetos (inicio):** la foto del grupo tiene profundidad y la cámara gira un poco con el ratón; en móvil se mece sola y acompaña al scroll. Los 16 objetos reaccionan al pasar el ratón o tocarlos, y varios pueden moverse a la vez: el teléfono suena, la piña se sacude las hojas, en la bola nieva, el extintor suelta humo, el mono toca los platillos, el megáfono lanza ondas, el pato salta, el flotador bota, el pollo se aprieta, el matasuegras se desenrolla y el resto se balancea o tiembla. El globo levita y, si se toca, se suelta, sale volando de la foto y a los pocos segundos vuelve como si nada. Cada objeto está recortado aparte (`media/sala/`) con la herramienta de separar sujetos de macOS (Vision), solo para preparar las imágenes. Detrás va la imagen de la sala vacía que preparó Nuria: tiene un mapa en grises que indica lo cerca que está cada punto (cada peana, con su propia profundidad) y se redibuja con WebGL, que ya viene en el navegador; cada recorte se desplaza según su distancia. Si no puede funcionar, se ve la foto normal.
- **Trituradora de reclamaciones:** al enviar la hoja, lo escrito baja convertido en papel hasta el botón «Enviar», que se lo traga, se atasca un momento y lo saca por debajo hecho tiras. Las tiras caen por delante del footer. Con movimiento reducido, la respuesta sale directamente.
- **Maniquí (inicio):** saluda al hacer hover y cada vez que aparece con el scroll. El post-it «ARCHIE» va pegado a la cabeza.
- **Miguel Ángel (About):** en reposo solo se ve el retrato, que sigue al ratón con los ojos. Son tres capas sobre el cuadro: el blanco de los ojos, el iris y los párpados. Con hover aparece el extintor sobre la cara, con opacidad del 100 %. En móvil aparece con el scroll.
- **Caracol de About:** camina despacio sobre «NO ESTAMOS LOCOS» hacia el lado donde está el ratón, sin salirse del título. Si el ratón se posa sobre él, se para y mira al usuario. En móvil camina hacia donde se toca la pantalla y mira al usuario al tocarlo.
- **Accesibilidad:** con «reducir movimiento» activado en el dispositivo, las animaciones se suavizan o se quitan.

Imágenes del caracol, en el orden de Figma:

1. Mira al usuario (iba hacia la izquierda)
2. Camina hacia la izquierda
3. Camina hacia la derecha
4. Mira al usuario (iba hacia la derecha)

## Cambios respecto a Figma

- Se corrigen las erratas de los textos.
- 13 de las 20 preguntas usan textos nuevos, para que el resultado se acerque más al tipo de cada persona y cada bloque tenga 3 preguntas de una letra y 2 de la otra.
- Cada pregunta tiene 7 casillas, de «Nada» a «Mucho» (en Figma, al revés), y encima se ve por cuál se va («1 / 20»).
- El botón de los formularios dice «Enviar», y la hoja de reclamaciones no pide «Fuente».
- Los «Detalles con personalidad» no están en Figma: se propusieron y se aprobaron uno a uno.
- El header lleva un botón «Hacer test» en todas las páginas, menos en el test.
- En móvil (menos de 576 px de ancho), el header se queda con el logo y una hamburguesa de dos rayas finas. Al tocarla se abre un menú a pantalla completa, como el de Archie: «01. Resultados», «02. About Tess», el botón verde «Hacer test» y, abajo, «Instagram» y «¿Alguna recomendación?», que baja al formulario del footer. En el test, que no tiene footer, solo sale Instagram. El icono tiene el alto de las mayúsculas del logo, como la E que hace de menú en Archie. Al abrirlo, el logo se queda fijo, el panel de los enlaces baja como una persiana y las dos rayas se juntan y se cruzan en una X; al cerrarlo, todo vuelve al revés. Con movimiento reducido, aparece sin animación. Se cierra con la X, con Esc o al elegir un enlace. Es un `<dialog>` del navegador, así que el foco y la tecla Esc funcionan sin librerías.
- La pantalla de carga dice «TESS» en lugar de «ARCHI» y no lleva la X para saltarla.
- El hero de inicio usa el título «Tenemos una teoría (rara) sobre ti». En Figma queda encima, por error, una copia de la pregunta 6.
- El caracol de la carga mira hacia la derecha, que es hacia donde avanza.
- Los relacionados de la piña incluyen el pollo de goma, no la propia piña.

## Reglas de trabajo

- Trabajar **solo dentro de la carpeta `Tess`**. No leer, copiar ni modificar nada de otras carpetas.
- No usar librerías.
- No inventar secciones, componentes, contenido ni funcionalidades.
- No cambiar la estructura ni la dirección visual del diseño.
- Si falta un detalle, preguntar antes de decidirlo.
- El proyecto se entrega con un repositorio de GitHub. Hacer commit, push o pull solo cuando se pida.

## Proceso con IA

El diseño de Figma se hizo antes y sin delegarlo en la IA que programa la web. La IA lo interpreta y lo construye; las decisiones se toman y se revisan a mano.

### Herramientas

| Herramienta | Uso |
|---|---|
| Claude Code (Claude Opus 5.5) | Análisis del diseño, lógica del test, documentación y código |
| Conector de Figma para Claude | Lectura del diseño: medidas, textos, colores e imágenes |
| ChatGPT y Gemini | Todas las imágenes de la web |
| Vision (macOS) | Recorte de los 16 objetos de la sala de inicio, solo para preparar las imágenes |
| Vercel | Publicación de la web, conectada al repositorio de GitHub |

### Agentes

| Agente | Función |
|---|---|
| [maquetador](.claude/agents/maquetador.md) | Pasa las pantallas de Figma a HTML y CSS |
| [programador-test](.claude/agents/programador-test.md) | Programa el test, los formularios y las animaciones |
| [revisor-responsive](.claude/agents/revisor-responsive.md) | Revisa cada página en todos los tamaños |
| [revisor-calidad](.claude/agents/revisor-calidad.md) | Revisa código, accesibilidad, textos y rúbrica |

El registro de cuándo trabaja cada uno está en [PLAN.md](PLAN.md#uso-de-los-agentes).

### Skills

| Skill | Ajuste que define |
|---|---|
| [figma-a-web](.claude/skills/figma-a-web/SKILL.md) | Cómo pasar una pantalla de Figma a código |
| [responsive](.claude/skills/responsive/SKILL.md) | Tamaños y lista de comprobación |
| [filtro-amarillo](.claude/skills/filtro-amarillo/SKILL.md) | Cómo reproducir el filtro de las imágenes |
| [tono-tess](.claude/skills/tono-tess/SKILL.md) | Cómo escribir los textos nuevos |

### Prompts principales

Resumidos, en orden:

1. **Contexto.** Documento con la idea, la estructura, el test, los 16 perfiles, el tono y las normas. «Figma es la fuente de verdad. No inventes secciones, componentes ni contenido. Si falta un detalle, pregunta.»
2. **Revisión del diseño.** «Este es el enlace de Figma. Dime si entiendes todo y cómo sería la lógica de los resultados. No edites nada.»
3. **Descarte de objetos.** «Las imágenes del fondo se van descartando según las respuestas, hasta que en las últimas preguntas queden 2 o 3.»
4. **Animaciones.** Lista por páginas con qué se mueve, cuándo y qué sensación debe dar.
5. **Personalidad.** «Quiero que dé sensación de: no sé qué estoy haciendo, no entiendo nada, pero me gusta. Muy random, con un toque muy sutil de seriedad.»
6. **Dudas antes de empezar.** «Hazme todas las preguntas posibles, así ambos tenemos las cosas claras.»
7. **Cursor.** «Quiero que no tenga sentido, pero que siga la estética de la web. Hagamos una lluvia de ideas.»
8. **Correcciones.** «Has separado el sello demasiado de las imágenes y lo has hecho muy pequeño. En pantalla grande está perfecto.»

### Partes hechas con IA

- Propuesta de puntuación, letras de cada pregunta y comprobación de empates.
- Propuesta de los «Detalles con personalidad», de los que se eligió una parte.
- Este README, `PLAN.md`, los agentes y las skills.
- El HTML, el CSS y el JavaScript de la base, a partir de las medidas de Figma.
- La lógica del test y de los formularios, siguiendo las reglas acordadas.
- Las animaciones y los «Detalles con personalidad».
- Todas las correcciones del código, a petición de Nuria.
- La redacción de 13 de las 20 preguntas, a partir de las pruebas de Nuria, en las que el resultado no coincidía con su tipo. Se inspiran en los temas que mide 16 Personalidades, con frases propias.
- La conversión de las imágenes de Figma a WebP y sus versiones para el filtro amarillo.
- Los recortes de los objetos de la sala con Vision, el fondo con profundidad a partir de la imagen de la sala vacía y los retoques de lo que quedaba tapado (el cono, el donut).

### Cambios hechos a mano

No he escrito ni modificado código a mano. Todos los cambios que he ido notando al revisar la web en el navegador los he hecho a través de la IA: le explicaba qué fallaba o qué quería y después comprobaba que quedaba bien, tanto en el navegador como en el código.

Lo que es 100 % mío:

- La idea de Tess: un test de personalidad un poco diferente, con su tono y su humor.
- El diseño completo en Figma, que es la referencia de toda la web.
- Los 16 perfiles y los textos de partida.
- Las imágenes, que generé aparte con ChatGPT y Gemini, y la imagen de la sala vacía que sirve de fondo en Inicio.
- La revisión de todo: probar la web en el ordenador y en el móvil, hacer el test varias veces, pasárselo a otras personas y detectar lo que había que corregir.
- La elección de cada detalle: qué propuestas se quedan, cuáles se descartan y cómo se ajustan.

## Comparación con el proyecto manual

El proyecto manual es [**Archie**](https://archie-sigma-bay.vercel.app). Tess es una extensión de Archie: parte del mismo mundo y por eso sigue su misma estética. Son, por así decirlo, primos.

- **Qué ha sido más rápido con IA:** hacer el código, con muchísima diferencia.
- **Qué ha sido más difícil de controlar:** los pequeños detalles de diseño. El entendimiento con la IA ha sido bueno, pero ha habido que pedirle correcciones.
- **Qué partes del código se han tenido que corregir:** sobre todo detalles visuales, como el header y el footer, el tamaño y la posición del sello en tablet y móvil, o la forma en que se duerme el cursor. Cada corrección está en [PLAN.md](PLAN.md#historial).
- **Qué resultado visual es más fiel al diseño de la PEC 3:** los dos son fieles, porque Tess nace del mismo mundo que Archie y comparte su estética. Tess añade animaciones que al principio no estaban pensadas.
- **Qué se ha aprendido al comparar ambos procesos:** que, con conocimientos de diseño, la IA es un complemento perfecto para llevar el diseño a la realidad.
