// SALA DE LOS 16 OBJETOS (inicio)
// La foto del grupo con profundidad: la cámara sigue al ratón y algunos objetos tienen vida propia.
// 1. Medidas  2. Foto con profundidad  3. Reacciones  4. Globo  5. Sala
//
// Es una sola foto. «sala-profundidad.png» dice, en gris, lo cerca que está cada punto (blanco, lo más
// cercano), y la tarjeta gráfica la redibuja desde cada ángulo. Para mover un objeto sin arrastrar el fondo,
// «sala-recortes.png» guarda su silueta y «sala-detras.webp», lo que hay detrás. Si algo falla, queda la foto normal.

// 1. Medidas
// ----------------------------------------------------------------------------

// Todas las posiciones se miden sobre la foto a 2000 px de ancho
const ANCHO_SALA = 2000;
const ALTO_SALA = 1087.5;
const CAMARA = { x: 0.034, y: 0.02 }; // lo que se desplaza lo más cercano, en proporción a la foto
const EJE_CAMARA = 0.34; // la profundidad que no se mueve: la cámara gira a su alrededor
const ZOOM_SALA = 1.03; // para que no asomen los bordes

const TROZO = [859.375, 500, 687.5, 484.375].map((n) => n.toFixed(3)).join(); // en los recortes

const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

// 2. Foto con profundidad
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
uniform sampler2D foto, profundidad, recortes, detras;
uniform vec2 camara;
uniform vec4 zona;    // objeto que se mueve: centro y mitad de cada lado. Sin lados no se mueve ninguno
uniform float cercaObjeto;
uniform vec2 pivote, salto;
uniform mat2 forma;   // giro y estirado, al revés
uniform float flexible; // 1: solo se mueven las puntas
uniform vec2 suelta;  // la pieza suelta (el auricular): cuánto sube y cuánto se ladea
uniform float onda;
const vec2 LADOS = vec2(${ANCHO_SALA}., ${ALTO_SALA});
const float EJE = ${EJE_CAMARA};
const vec4 TROZO = vec4(${TROZO}); // parte de la foto que cubren los recortes: esquina y lados

// Menos de 1, dentro de la zona del objeto
float lejos(vec2 p) { vec2 d = abs(p - zona.xy) / zona.zw; return max(d.x, d.y); }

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
  vec2 p = desde(q, a) * LADOS;
  vec3 color = texture2D(foto, p / LADOS).rgb;
  if (zona.z > 0.) {
    // Se quita el objeto de su sitio y se pinta su recorte, ya movido, por encima
    float dentro = 1. - smoothstep(.93, 1., lejos(p));
    color = mix(color, texture2D(detras, (p - TROZO.xy) / TROZO.zw).rgb, dentro);
    vec2 o = desde(q, cercaObjeto) * LADOS;
    float punta = texture2D(recortes, (o - TROZO.xy) / TROZO.zw).g;
    vec2 s = mix(o, pivote + forma * (o - pivote - salto), mix(1., punta, flexible));
    s.y += punta * (suelta.x + suelta.y * (o.x - pivote.x));
    s.x += punta * onda * sin(o.y * .07 + o.x * .05);
    float silueta = texture2D(recortes, (s - TROZO.xy) / TROZO.zw).r * step(lejos(s), 1.);
    color = mix(color, texture2D(foto, s / LADOS).rgb, silueta);
  }
  gl_FragColor = vec4(color, 1.);
}`;

function crearFoto(lienzo, imagenes) {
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
  ['foto', 'profundidad', 'recortes', 'detras'].forEach((nombre, unidad) => {
    gl.activeTexture(gl.TEXTURE0 + unidad);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagenes[unidad]);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((eje) => gl.texParameteri(gl.TEXTURE_2D, eje, gl.CLAMP_TO_EDGE));
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((uso) => gl.texParameteri(gl.TEXTURE_2D, uso, gl.LINEAR));
    gl.uniform1i(dato(nombre), unidad);
  });

  const [camara, zona, cercaObjeto, pivote, salto, forma, flexible, suelta, ondaPuntas] =
    ['camara', 'zona', 'cercaObjeto', 'pivote', 'salto', 'forma', 'flexible', 'suelta', 'onda'].map(dato);

  return (vista, objeto, { giro = 0, ancho = 1, alto = 1, x = 0, y = 0, sube = 0, ladea = 0, onda = 0 } = {}) => {
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.uniform2f(camara, vista.x, vista.y);
    gl.uniform4f(zona, ...(objeto?.zona ?? [0, 0, 0, 0]));
    if (objeto) {
      const angulo = (giro * Math.PI) / 180;
      const [c, s] = [Math.cos(angulo), Math.sin(angulo)];
      gl.uniform1f(cercaObjeto, objeto.cerca);
      gl.uniform2f(pivote, ...objeto.pivote);
      gl.uniform2f(salto, x, y);
      // Al revés, porque para cada punto de la pantalla se busca de qué punto de la foto sale
      gl.uniformMatrix2fv(forma, false, [c / ancho, -s / alto, s / ancho, c / alto]);
      gl.uniform1f(flexible, objeto.flexible ? 1 : 0);
      gl.uniform2f(suelta, sube, ladea);
      gl.uniform1f(ondaPuntas, onda);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

// 3. Reacciones
// ----------------------------------------------------------------------------

// Vaivén que se va apagando. «t» va de 0 a 1
const vaiven = (t, veces) => Math.sin(t * Math.PI * 2 * veces) * (1 - t) ** 1.6;

// «zona» rodea al objeto (centro y mitad de cada lado), «alcance» es donde se toca (centro y radios) y «cerca», su profundidad.
// Solo se mueven los que se pueden separar bien del fondo. El resto, quietos
const REACCIONES = [
  // Dos timbrazos: vibra entero y el auricular da saltos en su sitio
  { objeto: 'telefono', zona: [973, 590, 113, 89], alcance: [975, 568, 112, 66], pivote: [990, 615], cerca: 0.37, dura: 2000,
    mover: (t) => {
      const timbre = Math.max(0, Math.sin(Math.min(1, t / 0.42) * Math.PI), t > 0.52 ? Math.sin(((t - 0.52) / 0.48) * Math.PI) : 0);
      const fuerza = Math.min(1, timbre * 2.5);
      return {
        x: Math.sin(t * 190) * 1.6 * fuerza, giro: Math.sin(t * 170) * 0.7 * fuerza,
        sube: (5 + Math.abs(Math.sin(t * 75)) * 7) * fuerza, ladea: Math.sin(t * 75) * 0.05 * fuerza,
      };
    } },
  { objeto: 'huevo', zona: [1242, 925, 66, 62], alcance: [1242, 927, 36, 44], pivote: [1242, 955], cerca: 0.86, dura: 1800,
    mover: (t) => ({ giro: vaiven(t, 4) * 14, x: vaiven(t, 4) * 4 }) }, // rueda un poco sobre la base
  // Se sacude las hojas, se le ponen de punta y vuelven a su sitio
  { objeto: 'pina', zona: [1427, 622, 82, 120], alcance: [1425, 700, 62, 170], pivote: [1424, 712], cerca: 0.58, dura: 1900, flexible: true,
    mover: (t) => {
      const sacudida = Math.sin(Math.min(1, t / 0.6) * Math.PI);
      const susto = t > 0.5 ? Math.sin(((t - 0.5) / 0.5) * Math.PI) * Math.exp(-(t - 0.5) * 3) : 0;
      return { giro: Math.sin(t * 48) * 8 * sacudida, onda: Math.sin(t * 48 - 1) * 3 * sacudida, alto: 1 + susto * 0.13, ancho: 1 + susto * 0.1 };
    } },
  { objeto: 'bola', zona: [1018, 838, 80, 96], alcance: [1018, 838, 62, 92], pivote: [1018, 918], cerca: 0.6, dura: 5200,
    mover: (t) => ({ giro: t < 0.2 ? vaiven(t / 0.2, 3) * 6 : 0 }), efecto: 'nieve' },
];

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
};

// 4. Globo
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
  imagen.src = 'media/sala-globo.webp';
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

// 5. Sala
// ----------------------------------------------------------------------------

async function iniciarSala(sala) {
  const cargar = async (ruta) => {
    const imagen = new Image();
    imagen.src = ruta;
    await imagen.decode();
    return imagen;
  };
  const imagenes = await Promise.all(['sala.webp', 'sala-profundidad.png', 'sala-recortes.png', 'sala-detras.webp'].map((nombre) => cargar(`media/${nombre}`)));
  await cargar('media/sala-globo.webp');

  const lienzo = crear('canvas', 'sala__foto');
  const pintarFoto = crearFoto(lienzo, imagenes);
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

  sala.append(lienzo, capa);
  const globo = crearGlobo(sala, pantalla);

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

  // Solo reacciona un objeto a la vez. Para repetir, hay que salir de él y volver a entrar
  let reaccion = null;
  let encima = null;
  const buscarObjeto = () => {
    const caja = sala.getBoundingClientRect();
    const x = ((raton.x - caja.left) / caja.width) * ANCHO_SALA;
    const y = ((raton.y - caja.top) / caja.height) * ALTO_SALA;
      return REACCIONES.find(({ alcance: [cx, cy, rx, ry], cerca }) => {
      const centro = pantalla(cx, cy, cerca);
      return Math.hypot((x - centro.x) / rx, (y - centro.y) / ry) < 1;
    }) ?? null;
  };
  const reaccionar = () => {
    const objeto = buscarObjeto();
    if (objeto === encima || reaccion) return;
    encima = objeto;
    if (objeto) reaccion = { objeto, desde: performance.now(), piezas: EFECTOS[objeto.efecto]?.crear() };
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
    encima = null;
    reaccionar();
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

    pincel.setTransform(1, 0, 0, 1, 0, 0);
    pincel.clearRect(0, 0, capa.width, capa.height);
    let movimiento;
    const objeto = reaccion?.objeto;
    if (objeto) {
      const t = Math.min(1, Math.max(0, (ahora - reaccion.desde) / objeto.dura));
      movimiento = objeto.mover(t);
      if (objeto.efecto) {
        const escala = capa.width / ANCHO_SALA;
        const origen = pantalla(0, 0, objeto.cerca);
        pincel.save();
        pincel.setTransform(escala * ZOOM_SALA, 0, 0, escala * ZOOM_SALA, origen.x * escala, origen.y * escala);
        EFECTOS[objeto.efecto].pintar(pincel, reaccion.piezas, t, (t * objeto.dura) / 1000);
        pincel.restore();
      }
      if (t === 1) reaccion = null;
    }
    pintarFoto(vista, objeto, movimiento);
    globo.mover(ahora, ritmo, raton);
    globo.pintar(sala.clientWidth / ANCHO_SALA);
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
