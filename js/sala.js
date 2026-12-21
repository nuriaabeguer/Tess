// SALA DE LOS 16 OBJETOS (inicio)
// La foto del grupo, separada en capas: la cámara sigue al ratón y cada objeto reacciona por su cuenta.
// 1. Medidas  2. Fondo con profundidad  3. Objetos  4. Reacciones  5. Efectos  6. Globo  7. Sala
//
// Cada objeto está recortado en «media/sala» y se coloca encima del fondo, ya sin objetos. El fondo
// tiene su mapa de profundidad («fondo-profundidad.png»: blanco, lo más cercano) y la tarjeta gráfica
// lo redibuja desde cada ángulo. Cada recorte se mueve según su distancia. Si algo falla, queda la foto normal.

// 1. Medidas
// ----------------------------------------------------------------------------

// Todas las posiciones se miden sobre la foto a 2000 px de ancho
const ANCHO_SALA = 2000;
const ALTO_SALA = 1087.5;
const CAMARA = { x: 0.034, y: 0.02 }; // lo que se desplaza lo más cercano, en proporción a la foto
const EJE_CAMARA = 0.34; // la profundidad que no se mueve: la cámara gira a su alrededor
const ZOOM_SALA = 1.03; // para que no asomen los bordes

const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

// 2. Fondo con profundidad
// ----------------------------------------------------------------------------

const VERTICES_SALA = `
attribute vec2 posicion;
varying vec2 uv;
void main() {
  uv = vec2(posicion.x * .5 + .5, .5 - posicion.y * .5);
  gl_Position = vec4(posicion, 0., 1.);
}`;

const PUNTOS_SALA = `
precision highp float;
varying vec2 uv;
uniform sampler2D foto, profundidad;
uniform vec2 camara;
const float EJE = ${EJE_CAMARA};

vec2 desde(vec2 q, float cerca) { return q - (cerca - EJE) * camara; }

void main() {
  vec2 q = (uv - .5) / ${ZOOM_SALA} + .5;
  // Se busca de lo más cercano a lo más lejano hasta dar con lo que se ve desde esta cámara
  float cerca = 1., paso = 1. / 40.;
  for (int i = 0; i < 40; i++) {
    if (texture2D(profundidad, desde(q, cerca)).r >= cerca) break;
    cerca -= paso;
  }
  float a = cerca, b = cerca + paso;
  for (int i = 0; i < 5; i++) {
    float medio = (a + b) * .5;
    if (texture2D(profundidad, desde(q, medio)).r >= medio) a = medio; else b = medio;
  }
  gl_FragColor = vec4(texture2D(foto, desde(q, a)).rgb, 1.);
}`;

function crearFondo(lienzo, imagenes) {
  const gl = lienzo.getContext('webgl', { antialias: false });
  const programa = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTICES_SALA], [gl.FRAGMENT_SHADER, PUNTOS_SALA]].forEach(([tipo, codigo]) => {
    const parte = gl.createShader(tipo);
    gl.shaderSource(parte, codigo);
    gl.compileShader(parte);
    gl.attachShader(programa, parte);
  });
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programa));
  gl.useProgram(programa);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const posicion = gl.getAttribLocation(programa, 'posicion');
  gl.enableVertexAttribArray(posicion);
  gl.vertexAttribPointer(posicion, 2, gl.FLOAT, false, 0, 0);

  const dato = (nombre) => gl.getUniformLocation(programa, nombre);
  ['foto', 'profundidad'].forEach((nombre, unidad) => {
    gl.activeTexture(gl.TEXTURE0 + unidad);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagenes[unidad]);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((eje) => gl.texParameteri(gl.TEXTURE_2D, eje, gl.CLAMP_TO_EDGE));
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((uso) => gl.texParameteri(gl.TEXTURE_2D, uso, gl.LINEAR));
    gl.uniform1i(dato(nombre), unidad);
  });
  const camara = dato('camara');

  return (vista) => {
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.uniform2f(camara, vista.x, vista.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

// 3. Objetos
// ----------------------------------------------------------------------------

// Cada recorte: esquina y tamaño sobre la foto, el punto sobre el que gira (casi siempre, donde se apoya)
// y su profundidad. Van de atrás adelante, que es el orden en que se pintan
const PIEZAS = {
  caja: { x: 458.59, y: 247.66, ancho: 303.13, pivote: [610, 567], cerca: 0.278 },
  extintor: { x: 921.09, y: 128.13, ancho: 152.34, pivote: [998, 487], cerca: 0.22 },
  gnomo: { x: 753.13, y: 335.94, ancho: 103.13, pivote: [805, 590], cerca: 0.369 },
  mono: { x: 1148.44, y: 459.38, ancho: 142.97, pivote: [1220, 668], cerca: 0.38 },
  cono: { x: 1357.03, y: 355.47, ancho: 254.69, pivote: [1484, 748], cerca: 0.341 },
  telefono: { x: 875.78, y: 519.53, ancho: 160.94, pivote: [985, 607], cerca: 0.369 },
  auricular: { x: 900.78, y: 514.06, ancho: 166.41, pivote: [982, 548], cerca: 0.369 },
  corona: { x: 1360.94, y: 528.13, ancho: 127.34, pivote: [1422, 712], cerca: 0.58 },
  pina: { x: 1363.28, y: 698.44, ancho: 126.56, pivote: [1424, 870], cerca: 0.58 },
  donut: { x: 468.75, y: 589.06, ancho: 281.25, pivote: [610, 912], cerca: 0.471 },
  llave: { x: 827.34, y: 661.72, ancho: 101.56, pivote: [840, 893], cerca: 0.431 },
  pollo: { x: 1057.81, y: 703.91, ancho: 328.91, pivote: [1220, 790], cerca: 0.639 },
  bola: { x: 958.59, y: 745.31, ancho: 117.97, pivote: [1018, 922], cerca: 0.6 },
  huevo: { x: 1210.94, y: 888.28, ancho: 62.5, pivote: [1242, 962], cerca: 0.859 },
  megafono: { x: 293.75, y: 808.59, ancho: 318.75, pivote: [450, 920], cerca: 0.761 },
  pato: { x: 685.16, y: 839.06, ancho: 167.19, pivote: [770, 1015], cerca: 0.82 },
  matasuegras: { x: 1400.78, y: 948.44, ancho: 246.88, pivote: [1645, 978], cerca: 0.839 },
};

// 4. Reacciones
// ----------------------------------------------------------------------------

// Vaivén que se va apagando. «t» va de 0 a 1
const vaiven = (t, veces) => Math.sin(t * Math.PI * 2 * veces) * (1 - t) ** 1.6;
// Sube y baja una vez entre «desde» y «hasta»
const arco = (t, desde = 0, hasta = 1) => (t > desde && t < hasta ? Math.sin(((t - desde) / (hasta - desde)) * Math.PI) : 0);

// «piezas»: los recortes que forman el objeto. «mover» devuelve cómo se mueve cada uno en el instante «t»
// (desplazamiento sobre la foto, giro en grados y estirado). Si solo hay una pieza, se devuelve sin nombre
const OBJETOS = [
  // Da un salto pesado y retumba al caer
  { nombre: 'caja', dura: 1300,
    mover: (t) => {
      const golpe = t > 0.3 ? vaiven((t - 0.3) / 0.7, 4) : 0;
      return { y: -10 * arco(t, 0, 0.3), x: golpe * 2.5, alto: 1 - Math.abs(golpe) * 0.03, ancho: 1 + Math.abs(golpe) * 0.015 };
    } },
  // Tiembla y suelta una nube por la manguera
  { nombre: 'extintor', dura: 2400, efecto: 'humo',
    mover: (t) => {
      const fuerza = Math.min(1, (1 - t) * 4);
      return { x: Math.sin(t * 150) * 1.2 * fuerza, giro: Math.sin(t * 120) * 0.6 * fuerza };
    } },
  // Se balancea sobre los pies
  { nombre: 'gnomo', dura: 1600, mover: (t) => ({ giro: vaiven(t, 2.5) * 7, y: -Math.abs(Math.sin(t * Math.PI * 5)) * 3 * (1 - t) }) },
  // Toca los platillos: cuatro golpes
  { nombre: 'mono', dura: 1800, efecto: 'platillos',
    mover: (t) => {
      const golpe = Math.abs(Math.sin(t * Math.PI * 4)) * (1 - t * 0.6);
      return { y: -golpe * 4, alto: 1 + golpe * 0.025, ancho: 1 - golpe * 0.015 };
    } },
  // Cabecea sobre la base
  { nombre: 'cono', dura: 1700, mover: (t) => ({ giro: vaiven(t, 2.5) * 5 }) },
  // Dos timbrazos: vibra entero y el auricular da saltos en su sitio
  { nombre: 'telefono', piezas: ['telefono', 'auricular'], dura: 2000,
    mover: (t) => {
      const timbre = Math.max(0, Math.sin(Math.min(1, t / 0.42) * Math.PI), t > 0.52 ? Math.sin(((t - 0.52) / 0.48) * Math.PI) : 0);
      const fuerza = Math.min(1, timbre * 2.5);
      const base = { x: Math.sin(t * 190) * 1.6 * fuerza, giro: Math.sin(t * 170) * 0.7 * fuerza };
      return {
        telefono: base,
        auricular: { x: base.x, y: -(5 + Math.abs(Math.sin(t * 75)) * 7) * fuerza, giro: Math.sin(t * 75) * 3 * fuerza },
      };
    } },
  // Se sacude las hojas, se le ponen de punta y vuelven a su sitio
  { nombre: 'pina', piezas: ['pina', 'corona'], dura: 1900,
    mover: (t) => {
      const sacudida = Math.sin(Math.min(1, t / 0.6) * Math.PI);
      const susto = t > 0.5 ? Math.sin(((t - 0.5) / 0.5) * Math.PI) * Math.exp(-(t - 0.5) * 3) : 0;
      return {
        pina: { giro: Math.sin(t * 48) * 1.2 * sacudida },
        corona: { giro: Math.sin(t * 48) * 8 * sacudida, alto: 1 + susto * 0.13, ancho: 1 + susto * 0.1 },
      };
    } },
  // Bota como lo que es: un flotador
  { nombre: 'donut', dura: 1500,
    mover: (t) => {
      const bote = vaiven(t, 3);
      return { alto: 1 + bote * 0.06, ancho: 1 - bote * 0.04, y: -Math.max(0, bote) * 4 };
    } },
  { nombre: 'llave', dura: 1700, mover: (t) => ({ giro: vaiven(t, 3) * 4 }) },
  // Se aprieta y recupera la forma a trompicones
  { nombre: 'pollo', dura: 1500,
    mover: (t) => {
      const forma = t < 0.2 ? -Math.sin((t / 0.2) * (Math.PI / 2)) : -Math.cos(((t - 0.2) / 0.8) * Math.PI * 3.5) * (1 - (t - 0.2) / 0.8) ** 1.5;
      return { ancho: 1 + forma * 0.12, alto: 1 - forma * 0.06 };
    } },
  { nombre: 'bola', dura: 5200, efecto: 'nieve', mover: (t) => ({ giro: t < 0.2 ? vaiven(t / 0.2, 3) * 6 : 0 }) },
  { nombre: 'huevo', dura: 1800, mover: (t) => ({ giro: vaiven(t, 4) * 14, x: vaiven(t, 4) * 4 }) }, // rueda un poco sobre la base
  { nombre: 'megafono', dura: 1800, efecto: 'ondas',
    mover: (t) => {
      const fuerza = Math.min(1, (1 - t) * 3);
      return { x: Math.sin(t * 160) * 1.3 * fuerza, y: Math.cos(t * 140) * 0.8 * fuerza };
    } },
  // Salta y se aplasta al caer
  { nombre: 'pato', dura: 1300,
    mover: (t) => {
      const bote = t > 0.45 ? vaiven((t - 0.45) / 0.55, 2) : 0;
      const salto = arco(t, 0, 0.45);
      return { y: -14 * salto, giro: Math.sin(t * Math.PI * 2) * 4 * (1 - t), alto: 1 - Math.abs(bote) * 0.07 + salto * 0.03, ancho: 1 + Math.abs(bote) * 0.05 };
    } },
  // Se desenrolla al soplar y vuelve a enrollarse
  { nombre: 'matasuegras', dura: 1600,
    mover: (t) => {
      const sopla = Math.sin(Math.min(1, t / 0.7) * Math.PI);
      return { ancho: 1 + sopla * 0.22, giro: -sopla * 2 };
    } },
];

// 5. Efectos
// ----------------------------------------------------------------------------

// Se dibujan sobre la foto, a la profundidad de su objeto. «t» va de 0 a 1 y «segundos», desde que empezó
const EFECTOS = {
  nieve: {
    crear: () => Array.from({ length: 46 }, () => ({
      angulo: azar(0, Math.PI * 2), radio: Math.sqrt(Math.random()) * 46, gira: azar(1.5, 5), cae: azar(10, 24), talla: azar(1.2, 2.6),
    })),
    pintar(pincel, copos, t, segundos) {
      const [x, y, radio] = [1018, 803, 50];
      pincel.beginPath();
      pincel.arc(x, y, radio, 0, Math.PI * 2);
      pincel.clip();
      pincel.globalAlpha = Math.min(1, t * 12, (1 - t) * 4);
      pincel.fillStyle = '#fff';
      copos.forEach((copo) => {
        // Primero el remolino y después, caer con calma
        const angulo = copo.angulo + copo.gira * 2 * (1 - Math.exp(-segundos * 1.4));
        const alto = Math.sin(angulo) * copo.radio + copo.cae * segundos;
        pincel.beginPath();
        pincel.arc(x + Math.cos(angulo) * copo.radio, y - radio + ((alto + radio * 3) % (radio * 2)), copo.talla, 0, Math.PI * 2);
        pincel.fill();
      });
    },
  },
  // Bocanadas blancas que salen de la boquilla, caen y se deshacen
  humo: {
    crear: () => Array.from({ length: 34 }, (_, i) => ({
      nace: (i / 34) * 1.3 + azar(0, 0.08), vx: azar(-28, 18), vy: azar(55, 95), talla: azar(5, 9),
    })),
    pintar(pincel, bocanadas, t, segundos) {
      const [x, y] = [946, 424];
      pincel.fillStyle = '#fdfbf9';
      bocanadas.forEach((bocanada) => {
        const vida = segundos - bocanada.nace;
        if (vida < 0 || vida > 1.1) return;
        const frena = 1 - Math.exp(-vida * 2.2);
        pincel.globalAlpha = 0.8 * (1 - vida / 1.1);
        pincel.beginPath();
        pincel.arc(x + (bocanada.vx * frena) / 2.2, y + (bocanada.vy * frena) / 2.2, bocanada.talla * (1 + vida * 3), 0, Math.PI * 2);
        pincel.fill();
      });
    },
  },
  // Un destello de rayas en cada golpe de platillos
  platillos: {
    crear: () => null,
    pintar(pincel, nada, t) {
      const golpe = (t * 4 + 0.5) % 1; // los platillos chocan en mitad de cada bote
      if (golpe > 0.35 || t > 0.95) return;
      const [x, y] = [1214, 585];
      pincel.globalAlpha = 1 - golpe / 0.35;
      pincel.strokeStyle = '#1c1c1c';
      pincel.lineWidth = 2.2;
      pincel.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const angulo = -Math.PI / 2 + (i - 2.5) * 0.5;
        const [desde, hasta] = [26 + golpe * 16, 38 + golpe * 22];
        pincel.beginPath();
        pincel.moveTo(x + Math.cos(angulo) * desde, y + Math.sin(angulo) * desde);
        pincel.lineTo(x + Math.cos(angulo) * hasta, y + Math.sin(angulo) * hasta);
        pincel.stroke();
      }
    },
  },
  // Ondas que salen de la bocina
  ondas: {
    crear: () => null,
    pintar(pincel, nada, t, segundos) {
      const [x, y] = [529, 907];
      pincel.strokeStyle = '#1c1c1c';
      pincel.lineWidth = 2.5;
      pincel.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const vida = segundos * 1.8 - i * 0.35;
        if (vida < 0 || vida > 1 || t > 0.8) continue;
        const radio = 1.05 + vida * 0.6;
        pincel.globalAlpha = (1 - vida) * 0.85;
        pincel.beginPath();
        pincel.ellipse(x, y, 80 * radio, 100 * radio, 0, -0.9, 0.9);
        pincel.stroke();
      }
    },
  },
};

// 6. Globo
// ----------------------------------------------------------------------------

const GLOBO = { x: 1160.2, y: 23.4, cerca: 0.2 }; // esquina, sobre la foto
const NUDO = [1322.7, 353];
const PEANA = [1321.9, 489];
const LARGO_HILO = 140;
const AUSENCIA_GLOBO = 3500;

// Flota atado y esquiva un poco el ratón. Si se toca, se suelta, se va por arriba y al rato vuelve como si nada
function crearGlobo(sala, pantalla) {
  const imagen = crear('img', 'sala__globo');
  imagen.alt = '';
  imagen.draggable = false;
  imagen.src = 'media/sala/globo.webp';
  const marco = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  marco.setAttribute('class', 'sala__hilo');
  marco.setAttribute('viewBox', `0 0 ${ANCHO_SALA} ${ALTO_SALA}`);
  marco.setAttribute('aria-hidden', 'true');
  const hilo = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  marco.append(hilo);
  sala.append(marco, imagen);

  let estado = 'atado';
  let desde = 0;
  let [x, y, vx, vy, giro] = [0, 0, 0, 0, 0];
  const cabo = { x: 0, y: 0 };

  const soltar = () => {
    if (estado !== 'atado') return;
    estado = 'suelto';
    desde = performance.now();
    vy = 1.2;
    // Vuela por delante del menú, salvo que la foto ya esté metida debajo de él
    sala.classList.toggle('sala--delante', sala.getBoundingClientRect().top > $('body > .header').offsetHeight);
  };
  imagen.addEventListener('pointerenter', soltar);
  imagen.addEventListener('pointerdown', soltar);

  const mover = (ahora, ritmo, raton) => {
    const segundos = ahora / 1000;
    const calma = { x: Math.sin(segundos * 0.8) * 5.5, y: Math.sin(segundos * 1.25) * 6 };
    const caja = imagen.getBoundingClientRect();
    if (estado === 'atado') {
      const dx = caja.left + caja.width / 2 - raton.x;
      const dy = caja.top + caja.height / 2 - raton.y;
      const distancia = Math.hypot(dx, dy) || 1;
      const fuerza = Math.max(0, 1 - distancia / (caja.width * 1.15)) * 46;
      const destino = { x: calma.x + (dx / distancia) * fuerza, y: calma.y + Math.min(0, (dy / distancia) * fuerza * 0.4) };
      vx = (vx + (destino.x - x) * 0.03 * ritmo) * 0.9 ** ritmo;
      vy = (vy + (destino.y - y) * 0.03 * ritmo) * 0.9 ** ritmo;
    } else if (estado === 'suelto') {
      vx = Math.cos((ahora - desde) / 420) * 2.5;
      vy = (vy - 0.11 * ritmo) * 0.985 ** ritmo;
      if (caja.bottom < -caja.height / 2) {
        estado = 'fuera';
        sala.classList.remove('sala--delante');
        desde = ahora;
      }
    } else if (estado === 'fuera') {
      vx = 0;
      vy = 0;
      if (ahora - desde > AUSENCIA_GLOBO) {
        estado = 'vuelve';
        x = 0;
      }
    } else {
      const falta = calma.y - y;
      vx = (calma.x + Math.sin(segundos * 1.6) * Math.min(30, falta * 0.15) - x) * 0.04;
      vy = Math.min(4.7, falta * 0.02 + 0.25);
      if (falta < 3) estado = 'atado';
    }
    x += vx * ritmo;
    y += vy * ritmo;
    giro += (vx * 2.8 + Math.sin(segundos * 0.8 + 1) * 1.6 - giro) * 0.08 * ritmo;
  };

  const pintar = (escala) => {
    const esquina = pantalla(GLOBO.x, GLOBO.y, GLOBO.cerca);
    imagen.style.transform = `translate(${(esquina.x + x) * escala}px, ${(esquina.y + y) * escala}px) rotate(${giro}deg) scale(${ZOOM_SALA})`;
    const atado = estado === 'atado';
    const nudo = pantalla(...NUDO, GLOBO.cerca);
    nudo.x += x;
    nudo.y += y;
    const destino = atado ? pantalla(...PEANA, GLOBO.cerca) : { x: nudo.x - vx * 14, y: nudo.y + LARGO_HILO };
    cabo.x += (destino.x - cabo.x) * (atado ? 1 : 0.14);
    cabo.y += (destino.y - cabo.y) * (atado ? 1 : 0.5);
    const curva = (nudo.x + cabo.x) / 2 + (atado ? x * 0.25 : vx * 9);
    hilo.setAttribute('d', `M${nudo.x} ${nudo.y} Q${curva} ${(nudo.y + cabo.y) / 2} ${cabo.x} ${cabo.y}`);
  };

  return { mover, pintar, atado: () => estado === 'atado' };
}

// 7. Sala
// ----------------------------------------------------------------------------

const cargarImagen = async (ruta) => {
  const imagen = new Image();
  imagen.src = ruta;
  await imagen.decode();
  return imagen;
};

// Coloca un recorte en la sala. Guarda su silueta para saber si el puntero está encima
function crearPieza(sala, nombre, imagen) {
  const datos = PIEZAS[nombre];
  const alto = (datos.ancho * imagen.naturalHeight) / imagen.naturalWidth;
  imagen.className = 'sala__objeto';
  imagen.alt = '';
  imagen.draggable = false;
  Object.assign(imagen.style, {
    left: `${(datos.x / ANCHO_SALA) * 100}%`,
    top: `${(datos.y / ALTO_SALA) * 100}%`,
    width: `${(datos.ancho / ANCHO_SALA) * 100}%`,
    transformOrigin: `${((datos.pivote[0] - datos.x) / datos.ancho) * 100}% ${((datos.pivote[1] - datos.y) / alto) * 100}%`,
  });
  const lienzo = crear('canvas');
  [lienzo.width, lienzo.height] = [imagen.naturalWidth, imagen.naturalHeight];
  const pincel = lienzo.getContext('2d', { willReadFrequently: true });
  pincel.drawImage(imagen, 0, 0);
  const silueta = pincel.getImageData(0, 0, lienzo.width, lienzo.height).data;
  sala.append(imagen);
  return { nombre, ...datos, alto, imagen, silueta, pixeles: [lienzo.width, lienzo.height] };
}

async function iniciarSala(sala) {
  const [fondo, profundidad, ...recortes] = await Promise.all([
    cargarImagen('media/sala/fondo.webp'),
    cargarImagen('media/sala/fondo-profundidad.png'),
    ...Object.keys(PIEZAS).map((nombre) => cargarImagen(`media/sala/${nombre}.webp`)),
    cargarImagen('media/sala/globo.webp'),
  ]);

  const lienzo = crear('canvas', 'sala__foto');
  const pintarFondo = crearFondo(lienzo, [fondo, profundidad]);
  const capa = crear('canvas', 'sala__efectos');
  const pincel = capa.getContext('2d');

  const vista = { x: 0, y: 0 };
  const destino = { x: 0, y: 0 };
  const raton = { x: -9999, y: -9999 };
  const sinRaton = matchMedia('(hover: none)');
  // De un punto de la foto a dónde se ve ahora, según la cámara
  const pantalla = (x, y, cerca) => ({
    x: (x - ANCHO_SALA / 2 + (cerca - EJE_CAMARA) * vista.x * ANCHO_SALA) * ZOOM_SALA + ANCHO_SALA / 2,
    y: (y - ALTO_SALA / 2 + (cerca - EJE_CAMARA) * vista.y * ALTO_SALA) * ZOOM_SALA + ALTO_SALA / 2,
  });
  // Lo que se desplaza cada pieza desde su sitio, sobre la foto
  const desplazamiento = ({ pivote: [x, y], cerca }) => {
    const punto = pantalla(x, y, cerca);
    return { x: punto.x - x, y: punto.y - y };
  };

  sala.append(lienzo);
  const globo = crearGlobo(sala, pantalla);
  const piezas = Object.keys(PIEZAS).map((nombre, i) => crearPieza(sala, nombre, recortes[i]));
  const porNombre = Object.fromEntries(piezas.map((pieza) => [pieza.nombre, pieza]));
  const objetos = OBJETOS.map((objeto) => ({ ...objeto, piezas: (objeto.piezas ?? [objeto.nombre]).map((nombre) => porNombre[nombre]) }));
  sala.append(capa);

  const medir = () => {
    const densidad = Math.min(2, devicePixelRatio);
    const ancho = Math.round(Math.min(ANCHO_SALA, sala.clientWidth * densidad));
    [lienzo, capa].forEach((elemento) => {
      elemento.width = ancho;
      elemento.height = Math.round((ancho * ALTO_SALA) / ANCHO_SALA);
    });
  };
  medir();
  new ResizeObserver(medir).observe(sala);

  // El objeto que hay bajo el puntero: se mira la silueta de sus piezas, de delante atrás
  const buscarObjeto = () => {
    const caja = sala.getBoundingClientRect();
    const x = ((raton.x - caja.left) / caja.width) * ANCHO_SALA;
    const y = ((raton.y - caja.top) / caja.height) * ALTO_SALA;
    for (let i = piezas.length - 1; i >= 0; i--) {
      const pieza = piezas[i];
      const movida = desplazamiento(pieza);
      const [px, py] = pieza.pivote;
      // Se deshace el zoom y el desplazamiento de la cámara
      const u = (px + (x - px - movida.x) / ZOOM_SALA - pieza.x) / pieza.ancho;
      const v = (py + (y - py - movida.y) / ZOOM_SALA - pieza.y) / pieza.alto;
      if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
      const [ancho, alto] = pieza.pixeles;
      if (pieza.silueta[(Math.floor(v * alto) * ancho + Math.floor(u * ancho)) * 4 + 3] > 120) {
        return objetos.find((objeto) => objeto.piezas.includes(pieza));
      }
    }
    return null;
  };

  // Cada objeto reacciona por su cuenta, aunque otros sigan moviéndose. Para repetir, hay que salir de él y volver a entrar
  const reacciones = new Map();
  let encima = null;
  const empezar = (objeto) => {
    if (!objeto || reacciones.has(objeto)) return;
    reacciones.set(objeto, { desde: performance.now(), piezas: EFECTOS[objeto.efecto]?.crear() });
  };
  const reaccionar = () => {
    const objeto = buscarObjeto();
    if (objeto === encima) return;
    encima = objeto;
    empezar(objeto);
  };

  addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    [raton.x, raton.y] = [evento.clientX, evento.clientY];
    const { left, top, width, height } = sala.getBoundingClientRect();
    destino.x = -limitar((raton.x - left - width / 2) / (innerWidth / 2), -1, 1) * CAMARA.x;
    destino.y = -limitar((raton.y - top - height / 2) / (innerHeight / 2), -1, 1) * CAMARA.y;
  });
  // Con el dedo, cada toque cuenta
  sala.addEventListener('click', (evento) => {
    [raton.x, raton.y] = [evento.clientX, evento.clientY];
    encima = buscarObjeto();
    empezar(encima);
    if (sinRaton.matches) [raton.x, raton.y] = [-9999, -9999];
  });

  let antes = performance.now();
  let activo = false;
  let visible = false;
  const paso = (ahora) => {
    activo = (visible || !globo.atado()) && sala.contains(lienzo);
    if (!activo) return;
    requestAnimationFrame(paso);
    const ritmo = Math.min(2, (ahora - antes) / 16.7);
    antes = ahora;

    if (sinRaton.matches) {
      // Sin ratón, la cámara se mece sola y acompaña al scroll
      const { top, height } = sala.getBoundingClientRect();
      destino.x = Math.sin(ahora / 2600) * CAMARA.x * 0.8;
      destino.y = limitar(1 - ((top + height / 2) / innerHeight) * 2, -1, 1) * CAMARA.y;
    }
    vista.x += (destino.x - vista.x) * 0.07 * ritmo;
    vista.y += (destino.y - vista.y) * 0.07 * ritmo;
    // La cámara sigue girando aunque el ratón ya esté quieto, y puede dejar un objeto justo debajo
    if (!sinRaton.matches) reaccionar();

    const escala = sala.clientWidth / ANCHO_SALA;
    pincel.setTransform(1, 0, 0, 1, 0, 0);
    pincel.clearRect(0, 0, capa.width, capa.height);
    const movimientos = new Map();
    reacciones.forEach((reaccion, objeto) => {
      const t = Math.min(1, (ahora - reaccion.desde) / objeto.dura);
      const movimiento = objeto.mover(t);
      objeto.piezas.forEach((pieza) => movimientos.set(pieza, objeto.piezas.length > 1 ? movimiento[pieza.nombre] : movimiento));
      if (objeto.efecto) {
        const tamano = capa.width / ANCHO_SALA;
        const origen = pantalla(0, 0, objeto.piezas[0].cerca);
        pincel.save();
        pincel.setTransform(tamano * ZOOM_SALA, 0, 0, tamano * ZOOM_SALA, origen.x * tamano, origen.y * tamano);
        EFECTOS[objeto.efecto].pintar(pincel, reaccion.piezas, t, (t * objeto.dura) / 1000);
        pincel.restore();
      }
      if (t === 1) reacciones.delete(objeto);
    });

    pintarFondo(vista);
    piezas.forEach((pieza) => {
      const movida = desplazamiento(pieza);
      const { x = 0, y = 0, giro = 0, ancho = 1, alto = 1 } = movimientos.get(pieza) ?? {};
      pieza.imagen.style.transform = `translate(${movida.x * escala}px, ${movida.y * escala}px) scale(${ZOOM_SALA}) `
        + `translate(${x * escala}px, ${y * escala}px) rotate(${giro}deg) scale(${ancho}, ${alto})`;
    });
    globo.mover(ahora, ritmo, raton);
    globo.pintar(escala);
  };
  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    if (!visible || activo) return;
    activo = true;
    antes = performance.now();
    requestAnimationFrame(paso);
  }).observe(sala);

  // Si el navegador retira la tarjeta gráfica, se vuelve a la foto normal
  lienzo.addEventListener('webglcontextlost', () => sala.querySelectorAll(':scope > :not(:first-child)').forEach((parte) => parte.remove()));
}

// Se prepara al acercarse con el scroll, para no retrasar la carga de la página
const salaInicio = $('.sala');
if (salaInicio && !sinMovimiento.matches) {
  const cerca = new IntersectionObserver(([entrada]) => {
    if (!entrada.isIntersecting) return;
    cerca.disconnect();
    iniciarSala(salaInicio).catch(() => {}); // queda la foto normal
  }, { rootMargin: '600px' });
  cerca.observe(salaInicio);
}
