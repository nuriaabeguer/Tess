// PERSONAJES
// 1. Maniquí de Inicio  2. Miguel Ángel  3. Caracol de About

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

const maniqui = $('.proyecto__maniqui');
const retrato = $('.about__retrato');
const caracolAbout = $('.about__caracol');
if (maniqui) iniciarManiqui(maniqui);
if (retrato) iniciarRetrato(retrato);
if (caracolAbout) iniciarCaracol(caracolAbout);
