// COMPARTIR
// La tarjeta vertical del resultado (1080 × 1920 px, medidas de Figma) y el popup que la enseña.
// Se dibuja en un canvas porque tiene que salir de la web como imagen.

const TARJETA = { ancho: 1080, alto: 1920, margen: 60 };
const LETRA_INFORME = { fuente: '400 64px "IBM Plex Mono"', espacio: 2.56, color: '#000' };
const LETRA_NOMBRE = { fuente: '700 77px "Overused Grotesk"', espacio: 3.08, color: '#1c1c1c' };
const LETRA_BOTON = { fuente: '500 54px "Overused Grotesk"', espacio: 5.4, color: '#fdfbf9' };
const HUECO_PALABRAS = 30; // separación mínima para que el nombre quepa en una línea
const GIRO_OBJETO = 7.07;

// 1. Dibujo
// ----------------------------------------------------------------------------

// Letra a letra, porque Safari no admite el espaciado entre letras en el canvas
function escribirPalabra(pincel, palabra, x, y, { fuente, espacio, color }) {
  pincel.font = fuente;
  pincel.fillStyle = color;
  [...palabra].forEach((letra, i) => {
    // Se mide hasta la letra incluida para respetar el ajuste entre parejas como «AT»
    const avance = pincel.measureText(palabra.slice(0, i + 1)).width - pincel.measureText(letra).width;
    pincel.fillText(letra, x + avance + espacio * i, y);
  });
}

function medirPalabra(pincel, palabra, { fuente, espacio }) {
  pincel.font = fuente;
  return pincel.measureText(palabra).width + espacio * palabra.length;
}

// Reparte las palabras de lado a lado, como los titulares de la web
function escribirFila(pincel, palabras, y, letra, ancho = TARJETA.ancho - TARJETA.margen * 2) {
  const medidas = palabras.map((palabra) => medirPalabra(pincel, palabra, letra));
  const hueco = (ancho - medidas.reduce((suma, medida) => suma + medida, 0)) / Math.max(1, palabras.length - 1);
  let x = TARJETA.margen;
  palabras.forEach((palabra, i) => {
    escribirPalabra(pincel, palabra, x, y, letra);
    x += medidas[i] + hueco;
  });
  return hueco;
}

function dibujarObjeto(pincel, perfil, imagen) {
  const { medidas: [ancho, alto], ficha, espejo } = perfil.imagen;
  // Todos ocupan una superficie parecida, sin pasarse de alto ni de ancho
  const escala = Math.min(Math.sqrt(250000 / (ancho * alto)), 615 / alto, 760 / ancho);
  pincel.save();
  pincel.translate(TARJETA.ancho / 2, 956);
  pincel.rotate(((ficha[3] || GIRO_OBJETO) * Math.PI) / 180);
  pincel.scale(espejo ? -escala : escala, escala);
  pincel.drawImage(imagen, -ancho / 2, -alto / 2, ancho, alto);
  pincel.restore();
}

function filasDelNombre(pincel, perfil) {
  const filas = perfil.nombre.map((fila) => fila.map((palabra) => palabra.toUpperCase()));
  filas[0][0] = `¡${filas[0][0]}`;
  filas.at(-1).push(`${filas.at(-1).pop()}!`);
  const palabras = filas.flat();
  const ocupado = palabras.reduce((suma, palabra) => suma + medirPalabra(pincel, palabra, LETRA_NOMBRE), 0);
  const cabe = ocupado + HUECO_PALABRAS * (palabras.length - 1) <= TARJETA.ancho - TARJETA.margen * 2;
  return cabe ? [palabras] : filas;
}

// Todo menos el fondo y el confeti, que va por detrás
function dibujarInforme(perfil, imagen) {
  const capa = crear('canvas');
  capa.width = TARJETA.ancho;
  capa.height = TARJETA.alto;
  const pincel = capa.getContext('2d');

  escribirFila(pincel, ['TRAS', 'UN', 'RIGUROSO'], 322, LETRA_INFORME);
  escribirFila(pincel, ['ANÁLISIS', 'SE', 'CONFIRMA'], 395, LETRA_INFORME);
  escribirFila(pincel, ['QUE', 'SOY:'], 468, LETRA_INFORME, 378);
  dibujarObjeto(pincel, perfil, imagen);

  const filas = filasDelNombre(pincel, perfil);
  filas.forEach((fila, i) => escribirFila(pincel, fila, filas.length === 1 ? 1494 : 1455 + i * 78, LETRA_NOMBRE));

  pincel.fillStyle = '#686852';
  pincel.fillRect(281, 1675, 518, 97);
  escribirPalabra(pincel, 'HACER TEST', 365, 1742, LETRA_BOTON);
  return capa;
}

// 2. Confeti de la tarjeta
// ----------------------------------------------------------------------------

// Cada papel tiene su sitio final, lejos de los textos y del objeto, para que todo se lea
function repartirConfeti() {
  const ocupado = [
    [60, 277, 1020, 468],
    [260, 630, 820, 1285],
    [60, 1400, 1020, 1535],
    [281, 1675, 799, 1772],
  ];
  const aire = 32;
  const papeles = [];
  for (let intento = 0; papeles.length < 95 && intento < 5000; intento += 1) {
    const x = azar(0, TARJETA.ancho);
    const y = azar(0, TARJETA.alto);
    const tapa = ocupado.some(([x1, y1, x2, y2]) => x > x1 - aire && x < x2 + aire && y > y1 - aire && y < y2 + aire);
    const pegado = papeles.some((papel) => Math.hypot(papel.x - x, papel.y - y) < 62);
    if (tapa || pegado) continue;
    papeles.push({
      x,
      y,
      ancho: azar(14, 24),
      alto: azar(20, 38),
      giro: azar(0, Math.PI * 2),
      vuelta: azar(0.35, 1), // cuánto se ve del papel: de canto o de frente
      color: COLORES_CONFETI[Math.floor(azar(0, COLORES_CONFETI.length))],
      espera: azar(0, 900),
      caida: azar(1400, 2400),
    });
  }
  return papeles;
}

function pintarTarjeta(lienzo, informe, papeles, tiempo = Infinity) {
  const pincel = lienzo.getContext('2d');
  pincel.fillStyle = '#fff';
  pincel.fillRect(0, 0, TARJETA.ancho, TARJETA.alto);
  papeles.forEach((papel) => {
    const avance = Math.min(1, Math.max(0, (tiempo - papel.espera) / papel.caida));
    const falta = (1 - avance) ** 2; // de 1 a 0, frenando al llegar
    pincel.save();
    pincel.translate(papel.x + Math.sin(falta * 9) * 40 * falta, papel.y - falta * (papel.y + 60));
    pincel.rotate(papel.giro + falta * 5);
    pincel.scale(1, papel.vuelta * Math.cos(falta * 14));
    pincel.fillStyle = papel.color;
    pincel.fillRect(-papel.ancho / 2, -papel.alto / 2, papel.ancho, papel.alto);
    pincel.restore();
  });
  pincel.drawImage(informe, 0, 0);
}

// 3. Popup
// ----------------------------------------------------------------------------

async function prepararTarjeta(perfil) {
  const imagen = new Image();
  imagen.src = `media/${perfil.id}.webp`;
  await Promise.all([
    imagen.decode(),
    ...[LETRA_INFORME, LETRA_NOMBRE, LETRA_BOTON].map(({ fuente }) => document.fonts.load(fuente)),
  ]);
  const informe = dibujarInforme(perfil, imagen);
  const papeles = repartirConfeti();
  // La imagen que se comparte, con el confeti ya en su sitio
  const final = crear('canvas');
  final.width = TARJETA.ancho;
  final.height = TARJETA.alto;
  pintarTarjeta(final, informe, papeles);
  const archivo = await new Promise((resolver) => {
    try {
      final.toBlob((blob) => resolver(blob && new File([blob], `Tess - ${nombreCompleto(perfil)}.png`, { type: 'image/png' })));
    } catch {
      resolver(null); // con la web abierta como archivo, sin servidor, el navegador no deja sacar la imagen
    }
  });
  return { informe, papeles, archivo };
}

function descargar(archivo) {
  const enlace = crear('a');
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = archivo.name;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 10000);
}

function iniciarCompartir(perfil) {
  const popup = $('.compartir');
  const lienzo = $('.compartir__tarjeta', popup);
  const boton = $('.boton', popup);
  let tarjeta;

  lienzo.setAttribute('aria-label', `Tras un riguroso análisis, se confirma que soy ${nombreCompleto(perfil).toLowerCase()}`);

  $('.ficha__compartir').addEventListener('click', async () => {
    popup.showModal();
    tarjeta ??= prepararTarjeta(perfil);
    let preparada;
    try {
      preparada = await tarjeta;
    } catch {
      // Si no carga una imagen, se cierra y al volver a pulsar se intenta otra vez
      tarjeta = undefined;
      popup.close();
      return;
    }
    const { informe, papeles, archivo } = preparada;
    // En móvil se abre el menú de compartir; en ordenador se descarga
    const seComparte = archivo && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] });
    boton.textContent = seComparte ? 'Compartir' : 'Descargar';
    boton.hidden = !archivo;
    boton.onclick = () => (seComparte ? navigator.share({ files: [archivo] }).catch(() => {}) : descargar(archivo));

    const empieza = performance.now();
    const paso = (ahora) => {
      const tiempo = sinMovimiento.matches ? Infinity : ahora - empieza;
      pintarTarjeta(lienzo, informe, papeles, tiempo);
      if (popup.open && tiempo < 3400) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  });

  $('.compartir__cerrar', popup).addEventListener('click', () => popup.close());
  popup.addEventListener('click', ({ target }) => target === popup && popup.close());
}
