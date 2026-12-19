// PERSONAJES
// 1. Maniquí de Inicio  2. Miguel Ángel  3. Caracol de About  4. Gnomo

// 1. Maniquí: saluda al pasar el ratón y cada vez que aparece con el scroll
// ----------------------------------------------------------------------------

function iniciarManiqui(maniqui) {
  const brazo = $('.proyecto__brazo', maniqui);
  const saludar = () => maniqui.classList.add('proyecto__maniqui--saluda');

  // Termina siempre el saludo, aunque el ratón se vaya a mitad
  brazo.addEventListener('animationend', () => maniqui.classList.remove('proyecto__maniqui--saluda'));
  maniqui.addEventListener('mouseenter', saludar);
  new IntersectionObserver(
    ([entrada]) => {
      if (entrada.isIntersecting) saludar();
    },
    { threshold: 0.6 },
  ).observe(maniqui);
}

// 2. Miguel Ángel: el hover está en el CSS; sin ratón, el extintor sale al centrar el retrato
// ----------------------------------------------------------------------------

function iniciarRetrato(retrato) {
  const sinRaton = matchMedia('(hover: none)');
  new IntersectionObserver(
    ([entrada]) => {
      retrato.classList.toggle('about__retrato--revelado', entrada.isIntersecting && sinRaton.matches);
    },
    { rootMargin: '-45% 0px -45% 0px' },
  ).observe(retrato);
  iniciarOjos(retrato);
}

// Los ojos siguen al ratón (o al dedo). Son tres capas sobre el cuadro: el blanco de los ojos,
// el iris, que se mueve, y los párpados, que lo tapan.
const GIRO_OJOS = { izquierda: 12, derecha: 20, vertical: 5 }; // en píxeles de la imagen original

async function iniciarOjos(retrato) {
  if (sinMovimiento.matches) return;
  const ojos = crear('div', 'about__ojos');
  const capas = ['fondo', 'iris', 'parpados'].map((nombre) => {
    const capa = crear('img');
    capa.alt = '';
    capa.src = `media/miguel-angel-${nombre}.webp`;
    return capa;
  });
  ojos.append(...capas);
  try {
    await Promise.all(capas.map((capa) => capa.decode()));
  } catch {
    return; // sin las tres capas, se queda el cuadro tal cual
  }
  $('img', retrato).after(ojos);

  const mirar = ({ clientX, clientY }) => {
    const { left, top, width, height } = ojos.getBoundingClientRect();
    const lejos = innerWidth * 0.35; // a esta distancia, la mirada ya no gira más
    const limitar = (valor) => Math.min(1, Math.max(-1, valor / lejos));
    const x = limitar(clientX - left - width / 2);
    const y = limitar(clientY - top - height / 2);
    ojos.style.setProperty('--mirada-x', (x * (x < 0 ? GIRO_OJOS.izquierda : GIRO_OJOS.derecha)).toFixed(2));
    ojos.style.setProperty('--mirada-y', (y * GIRO_OJOS.vertical).toFixed(2));
  };
  addEventListener('pointermove', mirar, { passive: true });
  addEventListener('pointerdown', mirar, { passive: true });
}

// 3. Caracol: camina sobre el título hacia el ratón y, si se posa encima, se para y mira
// ----------------------------------------------------------------------------

const VELOCIDAD_CARACOL = 0.055; // parte del título que recorre por segundo
const TIEMPO_MIRADA = 2000; // al tocarlo en una pantalla táctil

function iniciarCaracol(caracol) {
  const titular = caracol.parentElement;
  const imagenes = ['izquierda', 'derecha', 'mira-izquierda', 'mira-derecha'];
  imagenes.forEach((nombre) => {
    new Image().src = `media/caracol-${nombre}.webp`;
  });

  let lugar = 0.5; // 0 es el principio del título y 1, el final
  let sentido = 'izquierda';
  let destino = null; // posición horizontal del ratón o del dedo
  let mirando = false;
  let antes = 0;
  let activo = false;
  let finMirada;

  const ponerImagen = () => {
    const ruta = `media/caracol-${mirando ? 'mira-' : ''}${sentido}.webp`;
    if (caracol.getAttribute('src') !== ruta) caracol.src = ruta;
  };
  const estaEncima = ({ clientX, clientY }) => {
    const { left, right, top, bottom } = caracol.getBoundingClientRect();
    return clientX > left && clientX < right && clientY > top && clientY < bottom;
  };

  const paso = (ahora) => {
    const segundos = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    const caja = caracol.getBoundingClientRect();
    const falta = destino - (caja.left + caja.width / 2);
    const alFinal = (falta < 0 && lugar === 0) || (falta > 0 && lugar === 1);
    activo = !mirando && Math.abs(falta) > 4 && !alFinal;
    if (!activo) return;

    sentido = falta < 0 ? 'izquierda' : 'derecha';
    const avance = (VELOCIDAD_CARACOL * titular.offsetWidth * segundos) / Math.max(1, titular.offsetWidth - caja.width);
    lugar = Math.min(1, Math.max(0, lugar + Math.sign(falta) * avance));
    caracol.style.setProperty('--lugar', lugar.toFixed(5));
    ponerImagen();
    requestAnimationFrame(paso);
  };
  const caminar = () => {
    if (activo || mirando || destino === null || sinMovimiento.matches) return;
    activo = true;
    antes = performance.now();
    requestAnimationFrame(paso);
  };
  const mirar = (valor) => {
    mirando = valor;
    ponerImagen();
    caminar();
  };

  addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    destino = evento.clientX;
    mirar(estaEncima(evento));
  });
  addEventListener('pointerdown', (evento) => {
    if (evento.pointerType === 'mouse') return;
    clearTimeout(finMirada);
    if (estaEncima(evento)) {
      destino = null;
      mirar(true);
      finMirada = setTimeout(() => mirar(false), TIEMPO_MIRADA);
    } else {
      destino = evento.clientX;
      mirar(false);
    }
  });
}

// 4. Gnomo: asoma una vez en cada página y se esconde en cuanto alguien se acerca
// ----------------------------------------------------------------------------

const DISTANCIA_SUSTO = 90; // del borde del gnomo al ratón, en píxeles
const ESPERA_GNOMO = 900;

// Detrás de qué se esconde en cada página. La postura de cada sitio está en el CSS.
function buscarEscondite() {
  const inicio = $('.resultados');
  if (inicio) return [inicio, 'sobre-amarillo'];
  const about = $('.about');
  if (about) return [about, 'de-lado'];
  const relacionados = $('.relacionados');
  if (relacionados) return [relacionados, 'boca-abajo'];
  const tarjetas = $('.galeria__lista');
  if (!tarjetas) return [];
  // Con cuatro columnas hay un hueco encima de la cuarta tarjeta; con menos, se asoma por la primera
  const columnas = getComputedStyle(tarjetas).gridTemplateColumns.split(' ').length;
  return [tarjetas.children[columnas === 4 ? 3 : 0], 'sobre-tarjeta'];
}

function iniciarGnomo() {
  const [escondite, postura] = buscarEscondite();
  if (!escondite) return;

  const gnomo = crear('div', `gnomo gnomo--${postura}`);
  const imagen = crear('img');
  imagen.alt = '';
  imagen.src = 'media/gnomo.webp';
  gnomo.append(imagen);
  escondite.append(gnomo);

  let puntero = null;
  let aLaVista = false;
  let asomado = false;
  let espera;

  const estaCerca = () => {
    if (!puntero) return false;
    const { left, right, top, bottom } = gnomo.getBoundingClientRect();
    const dx = Math.max(left - puntero.x, 0, puntero.x - right);
    const dy = Math.max(top - puntero.y, 0, puntero.y - bottom);
    return Math.hypot(dx, dy) < DISTANCIA_SUSTO;
  };
  // Solo sale si está a la vista y no hay nadie cerca
  const intentar = () => {
    clearTimeout(espera);
    if (!aLaVista || asomado) return;
    espera = setTimeout(() => {
      if (estaCerca()) {
        intentar();
        return;
      }
      asomado = true;
      gnomo.classList.add('gnomo--asoma');
    }, ESPERA_GNOMO);
  };
  const vigilante = new IntersectionObserver(
    ([entrada]) => {
      aLaVista = entrada.isIntersecting;
      intentar();
    },
    { threshold: 1, rootMargin: '-64px 0px 0px' },
  );
  const oyentes = new AbortController();
  const comprobar = () => {
    if (!asomado || !estaCerca()) return;
    gnomo.classList.remove('gnomo--asoma');
    vigilante.disconnect();
    oyentes.abort(); // hasta la próxima página
  };
  const seguir = ({ clientX, clientY }) => {
    puntero = { x: clientX, y: clientY };
    comprobar();
  };

  vigilante.observe(gnomo);
  const opciones = { passive: true, signal: oyentes.signal };
  // En pantallas táctiles solo se asusta si lo tocan, no al deslizar el dedo
  addEventListener('pointermove', (evento) => evento.pointerType === 'mouse' && seguir(evento), opciones);
  addEventListener('click', seguir, opciones);
  addEventListener('scroll', comprobar, opciones);
}

const maniqui = $('.proyecto__maniqui');
const retrato = $('.about__retrato');
const caracolAbout = $('.about__caracol');
if (maniqui) iniciarManiqui(maniqui);
if (retrato) iniciarRetrato(retrato);
if (caracolAbout) iniciarCaracol(caracolAbout);
iniciarGnomo();
