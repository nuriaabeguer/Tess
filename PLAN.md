# PLAN: historial de Tess

Historial completo del proyecto: qué se decidió, por qué, qué se hizo y qué falta. Se actualiza al cerrar cada avance.

Cómo es Tess y cómo funciona está en el [README](README.md). Aquí se cuenta cómo se ha llegado hasta ahí.

**Entrega:** 22 de diciembre de 2026.

## Fases

- [x] **0. Definición:** contexto, revisión de Figma, lógica del test y comportamientos
- [x] **1. Base:** todas las páginas fieles a Figma y responsive
- [x] **2. Test:** preguntas, cálculo, descarte, comentarios y resultado
- [x] **3. Animaciones y detalles:** página por página, empezando por el caracol
- [x] **4. Repaso final:** móvil, pantallas grandes, accesibilidad y documentación

## Pendiente

### Para empezar

- [x] Crear y vincular el repositorio de GitHub (propio, separado de otros proyectos)
- [x] Archivo de Overused Grotesk dentro de la carpeta `Tess`
- [x] Enlace de la web de Archie
- [x] Descargar IBM Plex Mono (Regular, Medium y Bold) de Google Fonts
- [x] Librerías: no se usa ninguna

### Diseños y archivos

- [x] Favicon: caracol con fondo amarillo
- [x] Sello de expediente
- [x] Tarjeta para compartir (1080 × 1920 px)
- [ ] Revisar el popup de la tarjeta: no está en Figma
- [x] Audio del confeti
- [x] Origen del audio: Pixabay, autor Universfield
- [ ] Actualizar en Figma las preguntas (lista en el README), las 7 casillas y el contador «1 / 20»
- [ ] Cambiar en Figma el botón de los dos formularios a «Enviar»
- [ ] Quitar en Figma la copia de la pregunta 6 que tapa el título de Inicio
- [x] Imagen para compartir el enlace de la web (1200 × 628 px)
- [x] Publicar la web en Vercel y poner su dirección completa en los metadatos
- [ ] Girar en Figma las casillas: de «Nada» a «Mucho»
- [ ] Añadir en Figma el botón «Hacer test» del header
- [ ] Corregir en Figma los cuatro textos del repaso final (About, huevo, globo y pollo)
- [x] Comprobar que el enlace de Figma se puede abrir desde otra cuenta

### Por decidir

- [ ] Estilo de la casilla marcada y de los errores de formulario (Archie no los tiene)
- [x] Colores del confeti: los de Tess
- [x] Enlace de Instagram: lleva a la pantalla de inicio de sesión general, porque Tess es ficticia y no tiene cuenta

### Por comprobar

- [x] Recorte del brazo del maniquí: funciona con una sola imagen

### Documentación

- [x] IA de las imágenes: ChatGPT y Gemini
- [x] Anotar los cambios hechos a mano
- [x] Escribir la comparación con el proyecto manual (Archie)

## Historial

### 15 de diciembre de 2026: contexto y definición

**Punto de partida**
- El diseño de Figma ya estaba hecho antes de empezar con la IA.
- La IA recibió un documento con la idea, la estructura, el funcionamiento del test, los 16 perfiles, el tono y las normas de trabajo.
- Primera norma: HTML, CSS y JavaScript vanilla, sin librerías.

**Revisión de Figma**
- La IA leyó el archivo completo, sin editarlo, antes de proponer nada.
- El filtro amarillo resultó ser una capa `#FCF496` en modo *Lighten* sobre imágenes en blanco y negro.
- Se detectaron varias erratas, un resultado relacionado repetido en la piña y una diferencia entre el documento (5 respuestas) y el diseño (6 casillas).

**Lógica del test**
- Se mantienen las 6 casillas de Figma, con valores +5, +3, +1, −1, −3 y −5. Motivo: con 5 preguntas por bloque no puede haber empates.
- Se asigna a cada pregunta la letra a la que suma.
- El descarte de objetos depende de las respuestas: 16 → 8 → 4 → 2. Sustituye a las cantidades de Figma (16, 12, 8 y 4) para que el fondo sea coherente con el resultado.
- Los comentarios aparecen solo al terminar cada bloque, según la letra ganadora.

**Comportamientos y animaciones**
- Se definen la carga, los objetos flotantes, el maniquí, el caracol, Miguel Ángel, la máquina de escribir y el confeti con sonido.
- Los objetos se paran durante los comentarios, para que parezca que Tess está pensando.
- Se decide el tono de los detalles: Tess nunca se ríe. De las ideas propuestas por la IA se aceptan la reclamación desestimada, la tarjeta para compartir, el porcentaje que duda, el título de la pestaña, el post-it de las prisas, el caracol inspector y el sello. Se queda fuera la de los objetos que reaccionan al clic.

**Documentación**
- Se crea el README.
- Norma nueva: trabajar solo dentro de la carpeta `Tess`.

### 16 de diciembre de 2026: cierre de dudas

- Se cambian las preguntas 2, 4 y 14. Motivo: el bloque 1 sumaba siempre a E y el bloque 3 casi siempre a T, así que quien responde «Mucho» a todo quedaba muy inclinado.
- Se comprueban las 7.776 combinaciones de respuestas de cada bloque: no hay empates y cada letra gana la mitad de las veces.
- El perfil abierto desde la galería o los relacionados tiene su propia versión: sin «¡Eres...!», sin reclamaciones, sin sello ni confeti.

### 18 de diciembre de 2026: rúbrica y documentación

- Llega la rúbrica: Git, plan, agentes, skills y README, 1 punto cada uno.
- La entrega pasa del 23 al 22 de diciembre.
- Se confirma que el proyecto manual con el que hay que comparar es Archie.
- Norma nueva: Tess tendrá su propio repositorio y no se sube a ningún otro.
- Se crean `PLAN.md`, los agentes, las skills, `.gitignore` y `.gitattributes`. Las fases y los pendientes pasan del README a este archivo.
- Se crea el repositorio de Tess en GitHub y se sube la documentación.
- Se añaden las tipografías en `.woff2`. El archivo original de Overused Grotesk tenía esa extensión, pero era un TTF sin comprimir: se comprime y pasa de 195 a 101 KB, con el mismo resultado visual.
- Se revisa la web de Archie para usar los mismos estados de botones, enlaces y campos.

### 18 de diciembre de 2026: base de la web

- El archivo de Figma pasa a ser «PEC 06 - IA». Se compara con el anterior pantalla por pantalla: solo cambian Inicio y la pregunta 14.
- En la pregunta 14 se mantiene el texto acordado (suma a F), no el de Figma.
- En el hero de inicio de Figma hay una copia de la pregunta 6 encima del título. Se trata como un descuido y se usa el título.
- Se construyen las cinco páginas y la pantalla de carga, sin movimiento. Se toma como referencia 1440 px y después se adaptan los demás tamaños.
- Los 16 resultados comparten una sola página, que se rellena con `js/perfiles.js`. Así un cambio de diseño se hace una vez y no 16.
- Las posiciones de los objetos se guardan en porcentajes calculados desde Figma. En vertical, el fondo usa otra colocación en tres columnas.
- Filtro amarillo: se obtiene la curva de grises de cada imagen comparando el original con lo que muestra Figma, y se aplica a la imagen completa, porque Figma las exportaba recortadas.
- En móvil los títulos se alinean a la izquierda, porque repartidos dejaban huecos de hasta 8 letras. Nuria lo revisa y prefiere mantener el reparto a lo ancho de Figma, así que se recupera en todos los títulos, con las líneas equilibradas para que los huecos sean más parecidos.
- El fondo del caracol se hace transparente para que funcione igual sobre amarillo y sobre blanco.
- Primera revisión de Nuria: el footer ocupa justo la pantalla en escritorio y, en una columna, muestra primero el formulario y después los enlaces, como en Archie. También se quita el borde de las tarjetas de los perfiles.
- Segunda revisión de Nuria: el header se queda fijo al hacer scroll y el footer lo tapa al llegar abajo. Toma el color de la sección que tiene debajo para que el menú se lea siempre. Después se baja su altura y se separan más los enlaces.
- El post-it de ARCHIE se ancla por el centro a la cara del maniquí, con medidas que dependen del tamaño del maniquí. Antes usaba la esquina y medidas fijas, y en otras pantallas se movía de sitio.

### 18 de diciembre de 2026: el test

- La lógica va en su propio archivo, `js/test.js`, para separarla de lo común a todas las páginas.
- Solo se guardan las respuestas y los comentarios ya vistos. El perfil y los objetos que quedan se calculan a partir de ahí, así no pueden contradecirse. Si lo guardado está dañado, el test empieza de cero.
- Con el teclado, las flechas cambian de casilla; si además respondieran, sería imposible elegir con calma. Por eso se confirma con Intro o Espacio.
- Cada comentario está en pantalla un tiempo según lo largo que es. Nuria prueba el test y le parecen lentos: bajan de unos 6 segundos a unos 4.
- Los objetos que quedan mantienen su tamaño y se reparten al azar entre unos sitios fijados, con la condición de que todos se muevan.
- Nuria elige los mensajes de error con el tono de Tess y cambia el botón de los formularios de «Descubrir» a «Enviar», como en Archie.
- A Nuria le sale el cono (INTJ) en lugar de la bola de nieve (INFJ), su tipo en 16 Personalidades. La causa: varias preguntas describían algo a lo que casi todo el mundo dice que sí. Se reescriben 12 para que obliguen a elegir entre los dos polos, con textos propios.
- En la segunda prueba de Nuria vuelve a salir el cono. Se rehace el bloque 3 (T / F) con situaciones concretas en lugar de preguntar si se es racional, inspiradas en los temas de 16 Personalidades pero sin copiar sus frases.
- Se pasa de 6 a 7 casillas, como en 16 Personalidades, para poder responder «No sé». Como ahora puede haber empates, cada bloque tiene una pregunta clave que decide.
- Se añade un contador encima de la pregunta, pedido por Nuria.
- Los formularios muestran la respuesta en el sitio de los campos, para que la página no cambie de altura.
- Comprobado: ninguna de las 7.776 combinaciones de un bloque empata, los 16 perfiles se alcanzan y quedan 16, 8, 4 y 2 objetos.
- Si alguien va al menú con el teclado mientras se lee un comentario, la pregunta nueva ya no le quita el foco. Antes podía responderla sin querer.
- Se acepta un límite: con el test abierto en dos pestañas a la vez, se guarda el progreso de la última que responde.

### 18 de diciembre de 2026: animaciones de la carga y de los objetos

- El porcentaje no se adelanta nunca a lo que se ha cargado de verdad. Con todo descargado llega al 100 % en unos 2 segundos, incluida la duda del 78 %, y el caracol mira 1 segundo antes de dar paso a Inicio.
- La carga se muestra u oculta con un script corto dentro de `index.html`, para que la portada no asome antes.
- Cada objeto flota con duración, altura y punto de partida propios. El flotado usa `transform`, porque `translate` y `rotate` ya guardan su posición en el descarte.
- En los comentarios se baja la velocidad de la animación poco a poco, en lugar de pararla de golpe.
- Nuria revisa: el flotado casi no se aprecia, así que se aumenta. Pide además que el ratón empuje los objetos y que haya parallax en Inicio y en los post-its de los resultados.
- El empuje es mayor a medio camino entre el centro y el borde del objeto. Así no da un salto cuando el ratón lo cruza por el centro.
- El parallax tampoco se aprecia a la primera: se amplía y se le añade retraso respecto al scroll, como pide Nuria. El de los post-its se limita para que no tapen texto a la vista (comprobado en los 16 perfiles y en 7 tamaños).
- La máquina de escribir reserva el sitio del texto entero, para que las líneas no salten mientras se escribe. El lector de pantalla recibe la frase completa, no letra a letra.
- Nuria alarga los comentarios (se quedan 3 segundos una vez escritos) y cambia el confeti: en lugar de caer desde arriba, sale disparado de las esquinas de abajo.
- El confeti se dibuja en un `canvas` que se elimina al terminar. De momento usa los colores de Tess.
- Con movimiento reducido no hay flotado, empuje, parallax, máquina de escribir ni confeti.

### 18 de diciembre de 2026: maniquí, Miguel Ángel y caracol de About

- El maniquí saluda con una sola imagen, usada dos veces: el cuerpo sin antebrazo y el antebrazo recortado, que gira sobre el codo. El saludo siempre termina, aunque el ratón se vaya a mitad.
- El maniquí saluda con el hover y también al aparecer con el scroll, en todas las pantallas. Sin ratón, el extintor sale cuando el retrato llega al centro de la pantalla.
- El caracol recorre un 5,5 % del título por segundo, así tarda lo mismo en móvil que en una pantalla grande. No sale del título. Nuria lo ve pequeño en móvil y tablet, así que se amplía ahí sin quitarle recorrido.

### 18 de diciembre de 2026: detalles del test

- El post-it de las prisas dice los segundos reales, en letra. En móvil es más bajo y ancho para no tapar el comentario. Nuria lo prueba, no le convence y se elimina.
- El caracol inspector pasa por detrás de la pregunta y no bloquea las casillas. Con movimiento reducido no sale. Nuria pide que salga antes (de 12 a 6 segundos), solo dos veces por test, la segunda en dirección contraria y con al menos 5 preguntas entre medias.
- Nuria echa en falta el parallax en los post-its de About: se añade a los dos. El de Miguel Ángel se mueve menos, porque tiene texto justo debajo.
- El título de la pestaña concuerda con el objeto: «Pato de goma (confirmado)», «Piña (confirmada)».

### 18 de diciembre de 2026: sello, tarjeta para compartir y favicon

- Nuria diseña en Figma el sello, el favicon y la plantilla de la tarjeta, y pide confeti también en la tarjeta.
- El sello se exporta como PNG, porque en SVG pesaba 8,8 MB por el trazo de pincel. El hueco del número se deja vacío y se rellena por código.
- El sello se prueba primero sobre la imagen del objeto. A Nuria no le convence ahí y pasa a estar justo encima del título, más pequeño. En móvil queda entre la imagen y el título, sin pisar ninguno.
- Una sola plantilla sirve para los 16 perfiles. «Un mono con platillos» es el único nombre que no cabe en una línea y va en dos.
- El confeti de la tarjeta no pisa ni los textos ni el objeto.
- El popup no está en Figma. Se monta con piezas que ya existen: el amarillo, la X de la pantalla de carga y el botón de la web. Pendiente de que Nuria lo revise.
- A Nuria no le convence el corte seco entre el último comentario y la pantalla amarilla. De tres propuestas (el caracol trae el amarillo, la carpeta amarilla o un fundido) elige la carpeta.
- Durante los comentarios los objetos también reaccionan al ratón: a Nuria se le hacía raro verlos totalmente quietos. El flotado sigue parado.

### 18 de diciembre de 2026: sala con profundidad

- Nuria quiere más humor y más animación, pero con sentido y sin abrumar, y propone convertir la foto de los 16 objetos en un espacio 3D con vida.
- Se hace primero una prueba fuera de la web, solo con la cámara y el globo. Nuria la aprueba y se pasa a Inicio.
- El globo se recorta de la foto, porque sale de ella, y se rellena la pared que tapaba.
- En la primera versión, 13 objetos se movían deformando su trozo de foto. Nuria lo prueba y lo descarta: se deformaba también el fondo. Se quedan el globo, el huevo, la piña, el teléfono y la bola de nieve, ahora separados del fondo por su silueta. El resto no hace nada.
- Nuria ve raro el huevo: el recorte por color le cortaba la base. El huevo y las hojas de la piña se recortan de nuevo, trazados a mano.
- Se rehacen la piña (se sacude las hojas y se le ponen de punta) y el teléfono (el auricular salta en su sitio).
- Solo reacciona un objeto a la vez, y siempre por algo que hace el usuario.
- Los enlaces a Archie se abren en otra pestaña.

### 19 de diciembre de 2026: trituradora de reclamaciones

- De la lluvia de ideas, Nuria elige la trituradora. No se añade ninguna pieza nueva al diseño: la trituradora es el propio botón «Enviar» y los textos son los que ya había.
- Cada tira es una copia de la hoja recortada a su columna, así que lleva su trozo de lo que se ha escrito.
- Nuria quita la casilla «Fuente» de la hoja de reclamaciones: ahí no aporta nada. Se queda en el formulario del footer.
- En la primera prueba las tiras asomaban antes de tiempo y parecían una hoja entera. Se esconden hasta que toca y se separan entre sí.
- La respuesta tarda ahora unos 3 segundos en lugar de ser inmediata. Con movimiento reducido sigue siéndolo.

### 19 de diciembre de 2026: sala de espera, informe del caracol y ojos de Miguel Ángel

- Nuria elige tres ideas más de la lluvia de ideas. La pregunta 21 / 20 y el gnomo no los acaba de visualizar: con una explicación más detallada, se queda solo con el gnomo.
- La sala de espera usa la misma letra que los comentarios del test, con los objetos flotando detrás.
- El caracol del footer avanza a 1 mm por segundo, la velocidad de uno real, así que los centímetros que se leen son los que recorre en la pantalla.
- Los ojos de Miguel Ángel se recortan de su propio retrato. Donde estaba el iris se reconstruye el blanco del ojo y los párpados van por encima, para que la mirada no se salga.

### 19 de diciembre de 2026: el gnomo

- Sale solo una vez por página y no en el test, para no distraer ni competir con los caracoles.
- Espera a que el ratón esté lejos para asomar. En pantallas táctiles no se asusta al deslizar el dedo, solo si se toca.
- En About salía abajo del todo y se sube a la altura del retrato. En móvil, en Inicio, el gorro tocaba el texto: ahí es más pequeño y va a la derecha.
- Comprobado con medidas en 9 anchos, de 320 a 1920 px: no pisa ningún texto ni post-it.

### 19 de diciembre de 2026: el sello en tablet y móvil

- Nuria ve el sello pequeño y demasiado separado del objeto. Las medidas para pantallas pequeñas no se aplicaban, porque en el CSS iban antes que las generales.
- Ahora es más grande y sube lo que sobra debajo de cada objeto, así queda a la misma distancia en los 16 perfiles. En pantalla grande no cambia.

### 19 de diciembre de 2026: el cursor

- Nuria quiere un cursor absurdo que siga la estética. De seis ideas elige dos, la ficha de usuario y el cursor que se duerme, y pide añadirle zetas. Las prueba juntas en una maqueta y la aprueba.
- La flecha era una imagen del CSS y solo se cambiaba por una copia al dormirse. Nuria ve a veces los dos a la vez, porque el del sistema no siempre se esconde con el ratón quieto. Ahora la web dibuja siempre el suyo, como en la maqueta, y el del sistema solo queda en los campos de texto y en el popup.
- Sobre los enlaces la flecha se volvía amarilla. Nuria prefiere la mano de siempre, así que se dibuja una a juego con la flecha.
- La ficha se escondía a los pocos segundos para no tapar texto. A Nuria no le convence y se queda siempre visible.
- A Nuria no le salían las zetas: con el ratón quieto, el navegador avisa igualmente de movimientos mínimos y eso lo despertaba. Ahora solo cuenta a partir de 4 píxeles.
- Con la ficha fija, dormirse daba un golpe: el texto cambiaba en seco y la mano pasaba a ser flecha. Ahora el texto se funde, la ficha se estira y la mano también se tumba.
- No se duerme al escribir, con el popup abierto ni mientras pasa el caracol inspector.
- El turno de la sala de espera, la ficha y el sello comparten el mismo número durante toda la visita.

### 19 de diciembre de 2026: repaso final

- El agente revisor-calidad revisa el código, los textos y la documentación. Se corrigen cinco fallos: el contorno de «Enviar» que no se veía con el teclado, la primera pregunta que no se anunciaba al lector de pantalla, el número de usuario que cambiaba con el almacenamiento bloqueado, la tarjeta de compartir en blanco si fallaba una imagen y el caracol del footer, que corría al cargar la página.
- El agente revisor-responsive no llega a terminar. La medición se hace directamente: seis páginas en diez tamaños, de 320 a 2560 px, sin desplazamiento horizontal, imágenes rotas ni errores.
- También se miden la tarjeta de compartir y los comentarios del test en siete tamaños, y el texto al 200 % en cinco: nada se sale de la pantalla. Quedan por probar Safari, Firefox, un móvil y un lector de pantalla reales.
- Nuria aporta el sonido del matasuegras. Se le quita el silencio de los extremos, se pasa de 39 a 16 KB y suena con el disparo del confeti.
- Se compara la entrega con la rúbrica y con el enunciado. Nuria escribe la comparación con Archie y confirma que no ha tocado código a mano.

### 19 de diciembre de 2026: textos, metadatos y botón del header

- Nuria aprueba corregir cuatro textos que venían de Figma: «depende de a quién» en About, «la usaba» en el huevo, «los átomos de helio» en el globo y «Nº 1» en el pollo.
- El enlace de Instagram lleva a la pantalla de inicio de sesión general, porque Tess es ficticia y no tiene cuenta.
- Se añaden los metadatos para compartir el enlace, como en Archie. Nuria diseña la imagen en Figma. Los títulos y las descripciones son los que ya tenía cada página.
- Nuria pide un botón «Hacer test» en el header, con el estilo del botón del hero y en todas las páginas menos en el test. En móvil no cabe en una línea: el botón va junto al logo y los enlaces, debajo. Después pide bajar un poco la letra del menú: de 18 a 16 px en escritorio y de 13 a 12 px en móvil.
- Nuria pide que el número de usuario sea real. Se programa un contador en Vercel, pero necesita crear una base de datos, algo que no se ha dado en clase. Se descarta y el número vuelve a ser al azar, el mismo durante toda la visita.

### 20 de diciembre de 2026: pruebas con otras personas

- Una persona prueba el test y ve poco intuitivo que las casillas vayan de «Mucho» a «Nada». Nuria las gira: ahora van de «Nada» a «Mucho», como una escala de 0 a 100. El cálculo no cambia.
- Esa persona obtiene la bola de nieve y en 16 Personalidades es globo de helio: solo cambia la letra J / P. Se comprueba que el bloque 4 reparte J y P a partes iguales entre todas las combinaciones. Con una sola prueba no se puede saber qué falla, así que no se cambian las preguntas.
- Nuria confirma que las imágenes se hicieron con ChatGPT y Gemini.

### 21 de diciembre de 2026: Safari, WhatsApp y comprobación final

- Nuria quiere más sorpresas como el gnomo. De seis ideas elige dos: el subrayado amarillo, sin mensaje, y el post-it que sale al intentar irse por arriba. Nuria los prueba en local y le gustan.
- Nuria prueba la web en Safari y el matasuegras no suena. Safari solo permite el sonido si se ha tocado la página del resultado, y ahí aún no se ha tocado nada. Se acepta y se documenta: el confeti sale igual, sin sonido.
- La imagen dejó de salir al compartir el enlace por WhatsApp: los metadatos apuntaban a una dirección de Vercel que solo se abre con la cuenta de Nuria. Se cambian por la pública, tess-nine-psi.vercel.app.
- Comprobación final: ningún archivo de librerías ni de paquetes, nada cargado de otros servidores y la web publicada idéntica al repositorio. Se repasan los cinco puntos de la rúbrica y los mínimos del enunciado.
- Nuria quiere que reaccionen los 16 objetos de la sala, que se puedan mover varios a la vez (antes había que esperar a que terminara uno) y que los objetos se separen del fondo para mejorar la profundidad. Cada objeto se traza a mano y el borde se afina por color; se borran de la foto y se rellena lo que tapaban, también en el mapa de profundidad. Ahora el fondo vacío va con profundidad y cada objeto es una capa aparte que se mueve según su distancia. Cada uno tiene su reacción y no bloquea a los demás.
- Nuria revisa los recortes: el mono, una parte del pollo, el teléfono y el megáfono tenían bordes con rayas o trozos de fondo, y parte de las hojas de la piña se había quedado pintada en el cono. Se trazan a mano con más detalle y se usa el trazo tal cual, sin afinar el borde por color. Las hojas que tapan el cono se separan por color (lo naranja y la banda blanca son cono) y el cono tapado se completa fila a fila.
- Nuria ve que al moverse los objetos asoman trozos raros del fondo (la caja fuerte, el megáfono) y que la columna de detrás del mono se corta con su silueta. Envía una imagen de la sala vacía. Encaja con la foto al ajustarla al mismo ancho, así que se usa como fondo alrededor de los objetos, con el tono corregido. La profundidad se rehace: cada peana se traza y tiene su propio plano, calculado con la parte que se ve, y coincide con la del objeto que lleva encima.
- Los bordes siguen con dientes y al gnomo le faltan trozos. Nuria pide usar su imagen vacía entera de fondo y poner encima los objetos recortados. Los recortes se rehacen con Vision, la herramienta de separar sujetos de macOS, desde un pequeño programa en Swift que solo prepara las imágenes; la web sigue sin librerías.
- Nuria pide afinar el cable del teléfono y el megáfono donde toca el donut. El cable rizado se recorta por su color rojo sobre la tela, y la parte de arriba del megáfono sigue el trazo de la boca para que no se lleve trozos del donut ni de la tela.
- Últimos retoques que pide Nuria: el trozo del cono que tapa la piña se rehace con el color de cada franja y el sombreado de la parte que se ve; el codo del gnomo deja de colarse en la caja fuerte, y las puntas del auricular ya no se quedan en el aparato al sonar.
- Al mover la sala, el trozo del donut que tapa el megáfono se deformaba en una mancha rosa. Se rehace con la forma real de la rosca, ajustando dos elipses al borde de fuera y al agujero, y se rellena con su propia superficie copiada en espejo desde la parte que se ve.

### 22 de diciembre de 2026: últimos detalles

- Nuria pide dos detalles en el footer: la flecha hacia arriba a la derecha de los enlaces del footer de Archie, que aquí se dibuja con CSS porque Archie la saca de una librería de iconos, y que en Inicio el logo de TESS suba hasta arriba con un scroll suave en lugar de saltar.
- El README añade la carpeta amarilla a la lista de animaciones.
- Al moverse el gnomo, en el borde de la caja fuerte quedaba una rallita: unos pelos sueltos del codo del gnomo que seguían en el recorte de la caja. Se borran de ese borde, que queda recto.
- El confeti toma como referencia el portátil de 14 pulgadas de Nuria. En móvil los papeles mantienen su tamaño y en pantallas grandes crecen hasta un 30 % y salen más (hasta 560), para que llenen igual que en el portátil. Después Nuria pide un poco más de cantidad: en el portátil pasan de 260 a 320 papeles y en móvil, de 120 a 150. Antes, a partir de 1300 px de ancho siempre salían 260 del mismo tamaño y en un monitor grande quedaban dispersos.
- A Nuria no le encanta cómo se ajusta el header en móvil y pide una hamburguesa clásica de tres rectángulos, con el estilo del menú de Archie pero con el botón «Hacer test» verde. Elige el header solo con el logo y la hamburguesa, y el botón dentro del menú. Abajo van «Instagram» y «¿Alguna recomendación?». El menú se monta con JavaScript a partir de los enlaces del header, así que sin JavaScript el header sigue como antes.
- La primera versión aparecía con un fundido y la hamburguesa era demasiado grande. Como en Archie, ahora aparece de golpe y el icono tiene el alto de las mayúsculas de TESS, con rectángulos más finos; la X va a juego.
- Nuria prueba que el menú baje de arriba abajo y suba al cerrarse, y se lo queda con dos cambios: el logo se queda fijo, y la hamburguesa pasa a dos rayas para que se puedan cruzar en una X al abrir.
- Se quita la X de la pantalla de carga: ya no se puede saltar, dura unos 2 segundos.

## Uso de los agentes

Se anota cada vez que un agente trabaja en el proyecto.

| Fecha | Agente | Tarea | Resultado |
|---|---|---|---|
| 18 dic 2026 | revisor-responsive | Revisar las cinco páginas en 11 anchos | 9 hallazgos: post-it que tapaba texto en tablet, huecos en textos justificados, zonas táctiles pequeñas y texto al 200 %, entre otros. Corregidos en `css/index.css`, salvo el opcional de los huecos en párrafos |
| 18 dic 2026 | revisor-calidad | Revisar el código del test y de los formularios | 7 hallazgos: formulario sin respuesta con el almacenamiento bloqueado, foco que se movía solo, casillas que no respondían a un lector de pantalla y textos que podían no leerse, entre otros. Corregidos, salvo el de las dos pestañas, que se acepta. Falta probarlo con un lector de pantalla real |
| 19 dic 2026 | revisor-calidad | Revisión final del código, los textos y la documentación | 5 fallos corregidos, 4 textos corregidos tras consultarlo con Nuria y documentación puesta al día |
| 19 dic 2026 | revisor-responsive | Revisión final en todos los tamaños | Sin terminar: se cerró la sesión. La medición se hizo sin el agente |
