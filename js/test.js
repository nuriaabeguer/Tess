// TEST DE TESS
// 1. Cálculo  2. Progreso guardado  3. Objetos del fondo  4. Preguntas  5. Comentarios y resultado
// 6. Detalles  7. Inicio

const PREGUNTAS_POR_BLOQUE = 5;
const VALORES = [-3, -2, -1, 0, 1, 2, 3]; // de «Nada» (izquierda) a «Mucho» (derecha)
// Cada bloque decide una letra del código del perfil: la primera o la segunda de su pareja
const PAREJAS = ['EI', 'SN', 'TF', 'JP'];

const PAUSA_RESPUESTA = 350; // para que se vea la casilla marcada
const PAUSA_OBJETOS = 900; // los objetos empiezan a moverse antes de la siguiente pregunta
const DURACION_VIAJE = 1500;
const PACIENCIA_INSPECTOR = 6000;
const DESCANSO_INSPECTOR = 5; // preguntas que pasan, como mínimo, hasta que vuelve a salir

// 1. Cálculo
// ----------------------------------------------------------------------------

// Un valor positivo suma a la letra de la pregunta y uno negativo, a la contraria.
// Si el bloque empata, decide la pregunta clave y, si ahí se respondió «No sé», la primera que no lo sea.
function letraGanadora(bloque, respuestas) {
  const [primera, segunda] = PAREJAS[bloque];
  const inicio = bloque * PREGUNTAS_POR_BLOQUE;
  const preguntas = PREGUNTAS.slice(inicio, inicio + PREGUNTAS_POR_BLOQUE);
  const puntos = preguntas.map(({ letra }, i) => respuestas[inicio + i] * (letra === primera ? 1 : -1));
  const suma = puntos.reduce((total, valor) => total + valor, 0);
  const clave = puntos[preguntas.findIndex((pregunta) => pregunta.clave)];
  const decision = suma || clave || puntos.find((valor) => valor !== 0);
  return decision > 0 ? primera : segunda;
}

// Letras de los bloques ya terminados: «E», «EN», «ENF»…
function calcularCodigo(respuestas) {
  const bloques = Math.floor(respuestas.length / PREGUNTAS_POR_BLOQUE);
  return PAREJAS.slice(0, bloques).map((_, bloque) => letraGanadora(bloque, respuestas)).join('');
}

// 2. Progreso guardado
// ----------------------------------------------------------------------------

// «comentados» son los bloques cuyo comentario ya se ha visto entero
// e «inspecciones», las preguntas en las que ha pasado el caracol
function leerProgreso() {
  const vacio = { respuestas: [], comentados: 0, inspecciones: [] };
  try {
    const { respuestas, comentados, inspecciones } = JSON.parse(localStorage.getItem(CLAVE_TEST));
    const valido =
      respuestas.length <= PREGUNTAS.length &&
      respuestas.every((valor) => VALORES.includes(valor)) &&
      Number.isInteger(comentados) &&
      comentados >= 0 &&
      comentados <= Math.floor(respuestas.length / PREGUNTAS_POR_BLOQUE);
    if (!valido) return vacio;
    return { respuestas, comentados, inspecciones: Array.isArray(inspecciones) ? inspecciones : [] };
  } catch {
    return vacio;
  }
}

function guardarProgreso() {
  try {
    localStorage.setItem(CLAVE_TEST, JSON.stringify(progreso));
  } catch {
    // Sin almacenamiento el test funciona igual, pero no se recuerda
  }
}

// 3. Objetos del fondo
// ----------------------------------------------------------------------------

// Sitios libres según cuántos objetos quedan: [x, y] en horizontal y [x, y] en vertical (% del fondo)
const SITIOS = {
  8: [
    [[10, 18], [18, 10]], [[37, 14], [52, 16]], [[65, 17], [82, 9]], [[89, 25], [83, 32]],
    [[11, 76], [17, 34]], [[39, 86], [18, 76]], [[64, 80], [50, 90]], [[89, 73], [82, 79]],
  ],
  4: [[[14, 22], [24, 13]], [[80, 20], [78, 24]], [[24, 80], [22, 77]], [[84, 76], [76, 87]]],
  2: [[[18, 26], [28, 16]], [[80, 74], [72, 83]]],
};

const NINGUNO = '-'; // no es letra de ningún perfil: salen todos los objetos
const sigueEnJuego = (objeto, codigo) =>
  [...codigo].every((letra) => objeto.dataset.codigo.includes(letra));

function mover(objeto, [x, y], [vx, vy]) {
  Object.entries({ x, y, vx, vy }).forEach(([clave, valor]) => objeto.style.setProperty(`--${clave}`, valor));
}

// Reparte los sitios al azar, pero cada objeto tiene que cambiar de verdad de posición
function repartirSitios(objetos) {
  const distancia = (objeto, [[x, y]]) =>
    Math.hypot(x - objeto.style.getPropertyValue('--x'), y - objeto.style.getPropertyValue('--y'));
  let mejor = { minima: -1 };

  for (let intento = 0; intento < 40; intento += 1) {
    const sitios = SITIOS[objetos.length]
      .map((sitio) => ({ sitio, orden: Math.random() }))
      .sort((a, b) => a.orden - b.orden)
      .map(({ sitio }) => sitio);
    const minima = Math.min(...objetos.map((objeto, i) => distancia(objeto, sitios[i])));
    if (minima > mejor.minima) mejor = { minima, sitios };
    if (minima > 25) break;
  }
  return mejor.sitios;
}

// Los descartados salen por el lado más cercano y el resto se redistribuye
function descartarObjetos(codigo, { animado = true } = {}) {
  const fondo = $('.fondo__objetos');
  const objetos = [...fondo.children];
  const quedan = objetos.filter((objeto) => sigueEnJuego(objeto, codigo));
  const salen = objetos.filter((objeto) => !quedan.includes(objeto));
  if (!salen.length) return;

  fondo.classList.toggle('fondo__objetos--viaje', animado);
  objetos.forEach((objeto) => objeto.style.setProperty('--retraso', `${Math.round(azar(0, 300))}ms`));

  const sitios = quedan.length ? repartirSitios(quedan) : [];
  quedan.forEach((objeto, i) => {
    const [horizontal, vertical] = sitios[i].map(([x, y]) => [x + azar(-3, 3), y + azar(-3, 3)]);
    mover(objeto, horizontal, vertical);
    objeto.style.setProperty('--g', Number(objeto.style.getPropertyValue('--g')) + azar(-9, 9));
    objeto.style.setProperty('--vg', Number(objeto.style.getPropertyValue('--vg')) + azar(-9, 9));
  });

  if (!animado) {
    salen.forEach((objeto) => objeto.remove());
    return;
  }
  salen.forEach((objeto) => {
    const fuera = (clave) => (objeto.style.getPropertyValue(clave) < 50 ? -50 : 150);
    const altura = (clave) => Number(objeto.style.getPropertyValue(clave)) + azar(-20, 20);
    mover(objeto, [fuera('--x'), altura('--y')], [fuera('--vx'), altura('--vy')]);
  });
  setTimeout(() => {
    salen.forEach((objeto) => objeto.remove());
    fondo.classList.remove('fondo__objetos--viaje');
  }, DURACION_VIAJE + 400);
}

// 4. Preguntas
// ----------------------------------------------------------------------------

function pintarPregunta(indice) {
  const [primera, ...resto] = PREGUNTAS[indice].titulo;
  const numero = String(indice + 1).padStart(2, '0');
  $('.test__contador').textContent = `${indice + 1} / ${PREGUNTAS.length}`;
  // El número va unido a la primera palabra, como en Figma
  pintarReparto($('.test__pregunta .reparto'), [[`${numero}. ${primera[0]}`, ...primera.slice(1)], ...resto]);
}

function mostrarPregunta({ conFoco = true } = {}) {
  // Si mientras tanto alguien ha ido al menú con el teclado, no se le quita el foco
  const focoLibre = document.activeElement === document.body || formulario.contains(document.activeElement);
  formulario.reset();
  pintarPregunta(progreso.respuestas.length);
  borrarTexto();
  formulario.hidden = false;
  ocupado = false;
  esperarAlInspector();
  // El foco vuelve a la primera casilla para seguir con el teclado y que se lea la pregunta nueva
  if (conFoco && focoLibre) {
    document.activeElement.blur();
    formulario.elements.respuesta[0].focus({ preventScroll: true });
  }
}

async function responder(valor) {
  if (ocupado) return;
  ocupado = true;
  clearTimeout(esperaInspector);
  progreso.respuestas.push(valor);
  guardarProgreso();
  await esperar(PAUSA_RESPUESTA);
  continuar();
}

// Con el ratón o el dedo, pulsar una casilla responde. Con el teclado, las flechas solo
// recorren las casillas y se confirma con Intro o Espacio.
function iniciarRespuestas() {
  let conFlechas = false;

  formulario.addEventListener('keydown', (evento) => {
    const casilla = evento.target;
    if (casilla.name !== 'respuesta') return;
    conFlechas = evento.key.startsWith('Arrow');
    if (evento.key !== 'Enter' && evento.key !== ' ') return;
    evento.preventDefault();
    if (evento.repeat || ocupado) return;
    casilla.checked = true;
    responder(Number(casilla.value));
  });
  formulario.addEventListener('pointerdown', () => {
    conFlechas = false;
  });
  formulario.addEventListener('keyup', () => {
    conFlechas = false;
  });
  // Se usa «click» y no «change» para poder pulsar también una casilla ya marcada con las flechas
  formulario.addEventListener('click', (evento) => {
    const casilla = evento.target;
    // Mientras se pasa de pregunta, la casilla marcada no cambia
    if (ocupado && casilla.closest('.test__casilla')) evento.preventDefault();
    else if (casilla.name === 'respuesta' && !conFlechas) responder(Number(casilla.value));
  });
  formulario.addEventListener('submit', (evento) => evento.preventDefault());
}

// Sala de espera: antes de la primera pregunta se da un turno, justo el siguiente
async function esperarTurno() {
  const numero = Number(numeroDeUsuario());
  const turno = crear('dl', 'test__turno');
  turno.setAttribute('aria-hidden', 'true');
  const atendido = crear('dd', '', numero - 1);
  turno.append(crear('dt', '', 'Su número:'), crear('dd', '', numero), crear('dt', '', 'Atendiendo al:'), atendido);
  $('.test').append(turno);
  aviso.textContent = `Su número: ${numero}. Atendiendo al: ${numero - 1}.`;
  await esperar(1900);

  atendido.textContent = numero;
  if (!sinMovimiento.matches) {
    atendido.animate({ translate: ['0 60%', '0 0'], opacity: [0, 1] }, { duration: 200, easing: 'ease-out' });
  }
  await esperar(700);
  turno.remove();
  borrarTexto();
}

// 5. Comentarios y resultado
// ----------------------------------------------------------------------------

const RITMO_TECLA = 32;
const PAUSA_LECTURA = 3000; // con el texto ya escrito

// Escribe letra a letra, con una pausa mayor al final de cada frase
async function escribir(texto) {
  const escrito = crear('span');
  const pendiente = crear('span', 'test__por-escribir', texto);
  comentario.replaceChildren(escrito, crear('span', 'test__cursor'), pendiente);

  for (let i = 1; i <= texto.length; i += 1) {
    const letra = texto[i - 1];
    escrito.textContent = texto.slice(0, i);
    pendiente.textContent = texto.slice(i);
    const finDeFrase = /[.,?!]/.test(letra) && texto[i] !== '.';
    await esperar(finDeFrase ? 260 : RITMO_TECLA);
  }
}

// Borra lo escrito de una pasada rápida, dure lo que dure el texto
async function borrarEscrito() {
  const escrito = $('span', comentario);
  if (!escrito) return;
  const texto = escrito.textContent;
  const pendiente = $('.test__por-escribir', comentario);
  const tramo = Math.ceil(texto.length / 40);
  for (let quedan = texto.length - tramo; quedan > -tramo; quedan -= tramo) {
    escrito.textContent = texto.slice(0, Math.max(0, quedan));
    pendiente.textContent = texto.slice(Math.max(0, quedan));
    await esperar(16);
  }
  await esperar(350);
}

async function mostrarTexto(texto) {
  formulario.hidden = true;
  aviso.textContent = texto; // el lector de pantalla lo recibe entero, no letra a letra
  if (sinMovimiento.matches) {
    comentario.textContent = texto;
    await esperar(texto.length * RITMO_TECLA);
  } else {
    await escribir(texto);
  }
  await esperar(PAUSA_LECTURA);
}

function borrarTexto() {
  comentario.textContent = '';
  aviso.textContent = '';
}

// Decide qué toca según lo respondido: pregunta, comentario de un bloque o resultado
async function continuar(opciones) {
  const { respuestas, comentados } = progreso;
  const codigo = calcularCodigo(respuestas);

  if (codigo.length > comentados) {
    cambiarFlotado(0);
    await mostrarTexto(COMENTARIOS[codigo.at(-1)]);
    progreso.comentados = codigo.length;
    guardarProgreso();
    if (codigo.length < PAREJAS.length) {
      borrarTexto();
      descartarObjetos(codigo);
      cambiarFlotado(1);
      await esperar(PAUSA_OBJETOS);
    }
  }

  if (codigo.length < PAREJAS.length) mostrarPregunta(opciones);
  else terminar(codigo);
}

// Del último comentario a la pantalla amarilla: se borra el texto, se van los objetos que quedaban
// y el amarillo sube desde abajo, como una carpeta que se cierra sobre el caso
async function cerrarCarpeta() {
  formulario.hidden = true;
  if (!sinMovimiento.matches) {
    await borrarEscrito();
    borrarTexto();
    descartarObjetos(NINGUNO);
    await esperar(700);
    const carpeta = crear('div', 'carpeta');
    $('.fondo').after(carpeta); // tapa los objetos, pero no el header, el texto ni el pie
    await carpeta.animate(
      { translate: ['0 calc(100% + 5rem)', '0 0'] },
      { duration: 1100, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', fill: 'both' },
    ).finished;
    document.body.classList.add('pagina-test--amarilla');
    carpeta.remove();
    await esperar(400);
  }
  document.body.classList.add('pagina-test--amarilla');
}

async function terminar(codigo) {
  const perfil = PERFILES.find((candidato) => candidato.codigo === codigo);
  // Se adelanta la descarga de la imagen mientras se lee la pantalla amarilla
  new Image().src = `media/${perfil.id}.webp`;
  await cerrarCarpeta();
  await mostrarTexto(ANTES_DEL_RESULTADO);
  location.replace(`resultado.html?perfil=${perfil.id}&origen=test`);
}

// 6. Detalles
// ----------------------------------------------------------------------------

// Caracol inspector: si se tarda en responder, cruza la pantalla, se para, mira y se va.
// Sale dos veces por test como mucho: la primera hacia la derecha y la segunda, de vuelta.
async function pasarInspector() {
  if (inspeccionando || document.hidden || sinMovimiento.matches) return;
  inspeccionando = true;
  progreso.inspecciones.push(progreso.respuestas.length);
  guardarProgreso();

  const deVuelta = progreso.inspecciones.length === 2;
  const sentido = deVuelta ? 'izquierda' : 'derecha';
  const [inicio, final] = deVuelta ? ['100vw', '-100%'] : ['-100%', '100vw'];
  const centro = 'calc(50vw - 50%)';
  const caracol = crear('img', 'inspector');
  caracol.alt = '';
  caracol.src = `media/caracol-${sentido}.webp`;
  const mirada = new Image();
  mirada.src = `media/caracol-mira-${sentido}.webp`;
  document.body.append(caracol);

  const caminar = (desde, hasta) =>
    caracol.animate({ translate: [desde, hasta] }, { duration: 7000, fill: 'forwards' }).finished;
  await caminar(inicio, centro);
  caracol.src = mirada.src;
  await esperar(2500);
  caracol.src = `media/caracol-${sentido}.webp`;
  await caminar(centro, final);
  caracol.remove();
  inspeccionando = false;
}

function esperarAlInspector() {
  clearTimeout(esperaInspector);
  const { respuestas, inspecciones } = progreso;
  const descansado = !inspecciones.length || respuestas.length - inspecciones.at(-1) >= DESCANSO_INSPECTOR;
  if (inspecciones.length < 2 && descansado) esperaInspector = setTimeout(pasarInspector, PACIENCIA_INSPECTOR);
}

// Título de la pestaña: reclama al usuario si se va a mitad del test
function iniciarTitulo() {
  const titulo = document.title;
  document.addEventListener('visibilitychange', () => {
    const aMedias = document.hidden && progreso.respuestas.length > 0;
    document.title = aMedias ? 'Su caso sigue abierto' : titulo;
  });
}

// 7. Inicio
// ----------------------------------------------------------------------------

const formulario = $('.test__pregunta');
const comentario = $('.test__comentario');
const aviso = $('.test__aviso');
const progreso = leerProgreso();
let ocupado = false;
let esperaInspector;
let inspeccionando = false;

iniciarRespuestas();
iniciarTitulo();
if (progreso.comentados) {
  descartarObjetos(calcularCodigo(progreso.respuestas).slice(0, Math.min(progreso.comentados, 3)), { animado: false });
}
// Quien tiene el test a medias ya hizo cola
const hayCola = !progreso.respuestas.length;
const cola = hayCola ? esperarTurno() : Promise.resolve();
cola.then(() => {
  continuar({ conFoco: false });
  // La primera pregunta sale más tarde que la página: se avisa al lector de pantalla
  if (hayCola) aviso.textContent = $('#test-titulo').textContent;
});
