// TESS
// 1. Utilidades  2. Fondo de objetos  3. Tarjetas  4. Carga  5. Formularios  6. Resultado  7. Header fijo y menú de móvil
// 8. Caracol del footer  9. Intento de fuga  10. Logo del footer  11. Inicio de cada página

// El test tiene su propio archivo: js/test.js

// 1. Utilidades
// ----------------------------------------------------------------------------

const CLAVE_TEST = 'tess-test'; // progreso del test guardado en el navegador
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
const DURACION_CARGA = 1300; // lo que tarda el porcentaje en subir si todo está ya cargado

const $ = (selector, raiz = document) => raiz.querySelector(selector);

const azar = (minimo, maximo) => minimo + Math.random() * (maximo - minimo);
const esperar = (tiempo) => new Promise((resolver) => setTimeout(resolver, tiempo));

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto) elemento.textContent = texto;
  return elemento;
}

// El mismo número durante toda la visita: es el turno del test, la ficha del cursor y el expediente del sello
let numeroAsignado;
function numeroDeUsuario() {
  numeroAsignado ??= String(Math.floor(azar(200, 1000)));
  try {
    const guardado = sessionStorage.getItem('tess-usuario');
    if (guardado) return guardado;
    sessionStorage.setItem('tess-usuario', numeroAsignado);
  } catch {
    // Sin almacenamiento, el número cambia en cada página
  }
  return numeroAsignado;
}

const buscarPerfil = (id) => PERFILES.find((perfil) => perfil.id === id);

// [['Un', 'cono'], ['de', 'tráfico']] → «Un cono de tráfico»
const nombreCompleto = (perfil) => perfil.nombre.flat().join(' ');

// Rellena un título repartido: una fila por cada línea y un <span> por cada grupo de palabras.
// Entre medias quedan espacios reales para que se lea y se copie bien.
function pintarReparto(titulo, filas) {
  titulo.replaceChildren();
  filas.forEach((palabras) => {
    const fila = crear('span', 'reparto__fila');
    fila.classList.toggle('reparto__fila--derecha', palabras.length === 1);
    palabras.forEach((palabra) => fila.append(crear('span', '', palabra), ' '));
    titulo.append(fila);
  });
}

// Coloca la imagen de un perfil con las medidas de Figma
function crearObjeto(perfil, posicion, { gris = false, prioritaria = false } = {}) {
  const [x, y, w, g] = perfil.imagen[posicion];
  const imagen = crear('img', 'objeto');
  imagen.alt = '';
  [imagen.width, imagen.height] = perfil.imagen.medidas;
  if (!prioritaria) imagen.loading = 'lazy';
  imagen.src = `media/${gris ? 'gris-' : ''}${perfil.id}.webp`;
  Object.entries({ x, y, w, g }).forEach(([clave, valor]) => imagen.style.setProperty(`--${clave}`, valor));
  if (perfil.imagen.espejo && posicion !== 'fondo') imagen.classList.add('objeto--espejo');
  return imagen;
}

// 2. Fondo de objetos (inicio y test)
// ----------------------------------------------------------------------------

function pintarFondo(contenedor) {
  PERFILES.forEach((perfil) => {
    const objeto = crearObjeto(perfil, 'fondo', { gris: true, prioritaria: true });
    const [vx, vy, vw, vg] = perfil.imagen.fondoVertical;
    Object.entries({ vx, vy, vw, vg }).forEach(([clave, valor]) => objeto.style.setProperty(`--${clave}`, valor));
    objeto.dataset.codigo = perfil.codigo;
    // Cada objeto flota a su ritmo: duración, altura y punto de partida distintos
    const ritmo = azar(4, 7);
    objeto.style.setProperty('--ritmo', `${ritmo}s`);
    objeto.style.setProperty('--fase', `${-azar(0, ritmo * 2)}s`);
    objeto.style.setProperty('--flote', azar(1.5, 2.6));
    // Parallax: los de arriba se quedan atrás con el scroll y los de abajo se adelantan,
    // para que el borde del hero no los corte
    const altura = Math.max(perfil.imagen.fondo[1], vy);
    objeto.style.setProperty('--profundidad', altura < 55 ? azar(20, 65) : azar(-45, -5));
    objeto.style.setProperty('--inercia', azar(5, 18));
    contenedor.append(objeto);
  });
}

// Frena (0) o reanuda (1) el flotado poco a poco
let frenado;
function cambiarFlotado(destino) {
  cancelAnimationFrame(frenado);
  const animaciones = $('.fondo__objetos')
    .getAnimations({ subtree: true })
    .filter((animacion) => animacion.animationName === 'flotar');
  const inicial = animaciones[0]?.playbackRate;
  const comienzo = performance.now();

  const paso = (ahora) => {
    const progreso = Math.min(1, (ahora - comienzo) / 1500);
    const velocidad = inicial + (destino - inicial) * progreso;
    animaciones.forEach((animacion) => {
      animacion.playbackRate = velocidad;
    });
    if (progreso < 1) frenado = requestAnimationFrame(paso);
  };
  if (animaciones.length) frenado = requestAnimationFrame(paso);
}

// El ratón aparta un poco los objetos al pasar y luego vuelven a su sitio, como con un muelle
const EMPUJE = 34; // desplazamiento máximo, en píxeles

function iniciarEmpuje(contenedor) {
  const objetos = [...contenedor.children].map((elemento) => ({ elemento, x: 0, y: 0, vx: 0, vy: 0 }));
  let raton = null;
  let antes = 0;
  let activo = false;

  // Hacia dónde debe ir el objeto: nada en el centro y en el borde, y lo máximo a medio camino
  const destinoDe = ({ elemento, x, y }) => {
    if (!raton) return [0, 0];
    const caja = elemento.getBoundingClientRect();
    const dx = caja.left + caja.width / 2 - x - raton.x;
    const dy = caja.top + caja.height / 2 - y - raton.y;
    const distancia = Math.hypot(dx, dy) || 1;
    const radio = Math.max(caja.width, caja.height) / 2 + 60;
    if (distancia > radio) return [0, 0];
    const fuerza = EMPUJE * Math.sin((distancia / radio) * Math.PI);
    return [(dx / distancia) * fuerza, (dy / distancia) * fuerza];
  };

  const paso = (ahora) => {
    const ritmo = Math.min(2, (ahora - antes) / 16.7); // igual de rápido en pantallas de 60 y 120 Hz
    antes = ahora;
    // Mientras cambian de sitio al cerrar un bloque, no se tocan
    const deViaje = contenedor.classList.contains('fondo__objetos--viaje');
    const destinos = deViaje ? [] : objetos.map(destinoDe);
    let enMovimiento = deViaje;

    destinos.forEach(([dx, dy], i) => {
      const objeto = objetos[i];
      objeto.vx = (objeto.vx + (dx - objeto.x) * 0.05 * ritmo) * 0.84 ** ritmo;
      objeto.vy = (objeto.vy + (dy - objeto.y) * 0.05 * ritmo) * 0.84 ** ritmo;
      objeto.x += objeto.vx * ritmo;
      objeto.y += objeto.vy * ritmo;
      const quieto = Math.hypot(objeto.vx, objeto.vy) < 0.02 && Math.hypot(dx - objeto.x, dy - objeto.y) < 0.2;
      if (quieto && !dx && !dy) objeto.x = objeto.y = 0;
      if (!quieto) enMovimiento = true;
      objeto.elemento.style.setProperty('--ex', `${objeto.x.toFixed(2)}px`);
      objeto.elemento.style.setProperty('--ey', `${objeto.y.toFixed(2)}px`);
    });

    activo = enMovimiento;
    if (activo) requestAnimationFrame(paso);
  };
  const despertar = () => {
    if (activo || sinMovimiento.matches) return;
    activo = true;
    antes = performance.now();
    requestAnimationFrame(paso);
  };

  addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    raton = { x: evento.clientX, y: evento.clientY };
    despertar();
  });
  document.documentElement.addEventListener('pointerleave', () => {
    raton = null;
    despertar();
  });
}

// Con el scroll, los objetos del hero van cada uno a su velocidad y los post-its de los resultados y de About
// se separan del texto. Además, todos van con retraso: se quedan atrás y luego alcanzan a la página.
function iniciarParallax() {
  const hero = $('.hero');
  const postits = [...document.querySelectorAll('.ficha__dato, .about .postit')];
  if (!hero && !postits.length) return;

  const objetos = hero && $('.fondo__objetos', hero);
  let alcanzado = scrollY; // sigue al scroll, pero más despacio
  let antes = 0;
  let activo = false;

  const pintar = () => {
    const tope = innerHeight * 0.5;
    const retraso = Math.min(tope, Math.max(-tope, scrollY - alcanzado)) / tope; // de −1 a 1
    if (hero) {
      const avance = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
      objetos.style.setProperty('--scroll', avance.toFixed(4));
      objetos.style.setProperty('--retraso-scroll', retraso.toFixed(4));
    }
    // Primero se mide todo y después se pinta, para no recalcular la página en cada post-it
    const posiciones = postits.map((postit) => {
      if (!postit.offsetParent) return 0; // no está a la vista
      // offsetTop no cuenta el propio parallax. El post-it de Miguel Ángel ya está colocado por su centro
      const mitad = postit.closest('.about__retrato') ? 0 : postit.offsetHeight / 2;
      const centro = postit.offsetParent.getBoundingClientRect().top + postit.offsetTop + mitad;
      // −1 al entrar por abajo, 0 en el centro de la pantalla y 1 al salir por arriba
      return Math.min(1, Math.max(-1, 1 - (centro / innerHeight) * 2));
    });
    postits.forEach((postit, i) => {
      postit.style.setProperty('--scroll', posiciones[i].toFixed(4));
      postit.style.setProperty('--retraso-scroll', retraso.toFixed(4));
    });
  };
  const paso = (ahora) => {
    const ritmo = Math.min(2, (ahora - antes) / 16.7);
    antes = ahora;
    alcanzado += (scrollY - alcanzado) * (1 - 0.93 ** ritmo);
    activo = Math.abs(scrollY - alcanzado) > 0.5;
    if (!activo) alcanzado = scrollY;
    pintar();
    if (activo) requestAnimationFrame(paso);
  };
  const despertar = () => {
    if (activo || sinMovimiento.matches) return;
    activo = true;
    antes = performance.now();
    requestAnimationFrame(paso);
  };

  addEventListener('scroll', despertar, { passive: true });
  addEventListener('resize', despertar);
  despertar();
}

// 3. Tarjetas de perfil (galería y relacionados)
// ----------------------------------------------------------------------------

function crearTarjeta(perfil) {
  const numero = String(PERFILES.indexOf(perfil) + 1).padStart(2, '0');
  const elemento = crear('li');
  const enlace = crear('a', 'tarjeta');
  enlace.href = `resultado.html?perfil=${perfil.id}`;
  enlace.setAttribute('aria-label', nombreCompleto(perfil));

  const gris = crearObjeto(perfil, 'tarjeta', { gris: true });
  gris.classList.add('tarjeta__gris');

  const datos = crear('span', 'tarjeta__datos');
  const nombre = crear('span', 'tarjeta__nombre');
  const [articulo, objeto, ...resto] = perfil.nombre.flat();
  [`${articulo} ${objeto}`, ...resto].forEach((parte) => nombre.append(crear('span', '', parte)));
  datos.append(crear('span', 'tarjeta__numero', `Personalidad Nº ${numero}`), nombre);

  enlace.append(crearObjeto(perfil, 'tarjeta'), gris, datos);
  elemento.append(enlace);
  return elemento;
}

// 4. Pantalla de carga
// ----------------------------------------------------------------------------

// Solo sale al entrar en la web. El porcentaje sigue la carga real de las imágenes.
function iniciarCarga(carga) {
  try {
    if (sessionStorage.getItem('tess-carga')) return;
    sessionStorage.setItem('tess-carga', 'vista');
  } catch {
    // Sin almacenamiento, la carga sale en cada visita a Inicio
  }

  const porcentaje = $('.carga__porcentaje', carga);
  const imagenes = [...document.images].filter((imagen) => imagen.loading !== 'lazy');
  let cargadas = 0;
  let cerrada = false;

  const mostrar = (valor) => {
    const entero = Math.floor(valor);
    porcentaje.textContent = `${entero}%`;
    porcentaje.setAttribute('aria-valuenow', entero);
    carga.style.setProperty('--avance', valor / 100);
  };
  const cerrar = () => {
    cerrada = true;
    carga.hidden = true;
  };

  // Sube hasta un valor sin adelantarse nunca a lo que se ha cargado de verdad
  const subir = (desde, hasta) =>
    new Promise((resolver) => {
      let valor = desde;
      let antes = performance.now();
      const paso = (ahora) => {
        if (cerrada) return;
        const real = (cargadas / imagenes.length) * 100;
        const tope = Math.min(hasta, Math.max(real, valor));
        valor = Math.min(tope, valor + ((ahora - antes) / DURACION_CARGA) * 100);
        antes = ahora;
        mostrar(valor);
        if (valor < hasta) requestAnimationFrame(paso);
        else resolver();
      };
      requestAnimationFrame(paso);
    });

  const animar = async () => {
    await subir(0, 78);
    await esperar(200);
    mostrar(77); // se lo piensa
    await esperar(450);
    await subir(77, 100);
    carga.classList.add('carga--completa');
    await esperar(900);
    carga.classList.add('carga--sale');
    await esperar(400);
    cerrar();
  };

  carga.hidden = false;
  $('.carga__cerrar', carga).addEventListener('click', cerrar);
  imagenes.forEach((imagen) => {
    const avanzar = () => {
      cargadas += 1;
    };
    if (imagen.complete) {
      avanzar();
      return;
    }
    imagen.addEventListener('load', avanzar, { once: true });
    imagen.addEventListener('error', avanzar, { once: true });
  });
  animar();
}

// 5. Formularios (recomendación y reclamación)
// ----------------------------------------------------------------------------

const RESPUESTAS_FORMULARIO = {
  recomendacion: 'Recomendación archivada. Quizá la leamos.',
  reclamacion: 'Su reclamación ha sido estudiada con detenimiento. Desestimada.',
};

// La fuente es opcional y nunca impide el envío
function opinarSobreFuente(fuente) {
  if (!fuente) return 'Sin fuentes. Como casi todo en internet.';
  if (/wikipedia/i.test(fuente)) return 'Wikipedia. Valiente.';
  if (/^(https?:\/\/|www\.)\S+$|^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(fuente)) return 'Fuente recibida. No la vamos a abrir.';
  const cita = fuente.length > 60 ? `${fuente.slice(0, 60).trim()}…` : fuente;
  return `Aceptamos «${cita}» como fuente. Con reservas.`;
}

const CAMPO_VACIO = {
  nombre: 'Falta el nombre. No archivamos anónimos.',
  mail: 'Falta el mail. No pensamos escribirte, pero falta.',
  mensaje: 'Falta el mensaje. El silencio no se puede archivar.',
};

function mensajeDeError(campo) {
  if (campo.required && !campo.value.trim()) return CAMPO_VACIO[campo.name];
  if (campo.validity.typeMismatch) return 'Eso no es un mail. Le falta, como mínimo, una @ con algo detrás.';
  return '';
}

// El texto del error va justo debajo de su campo y se borra al corregirlo
function pintarError(campo) {
  const mensaje = mensajeDeError(campo);
  const contenedor = campo.closest('.form__campo');
  const id = `${campo.id}-error`;
  let aviso = document.getElementById(id);

  if (!mensaje) {
    aviso?.remove();
    campo.removeAttribute('aria-invalid');
    campo.removeAttribute('aria-describedby');
    return false;
  }
  if (!aviso) {
    aviso = crear('p', 'form__error');
    aviso.id = id;
    contenedor.after(aviso);
  }
  aviso.textContent = mensaje;
  campo.setAttribute('aria-invalid', 'true');
  campo.setAttribute('aria-describedby', id);
  return true;
}

// Valida y simula el envío: los datos no salen del navegador
function iniciarFormulario(formulario) {
  const campos = [...formulario.querySelectorAll('input, textarea')];
  formulario.noValidate = true;

  formulario.addEventListener('input', ({ target }) => {
    if (target.hasAttribute('aria-invalid')) pintarError(target);
  });
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (formulario.classList.contains('form--triturando')) return;
    const primerError = campos.filter(pintarError)[0];
    if (primerError) {
      primerError.focus();
      return;
    }

    const respuesta = crear('div', 'form__respuesta');
    respuesta.tabIndex = -1;
    respuesta.append(crear('p', '', RESPUESTAS_FORMULARIO[formulario.dataset.formulario]));
    // Solo el formulario del footer pide una fuente
    const { fuente } = formulario.elements;
    if (fuente) respuesta.append(crear('p', '', opinarSobreFuente(fuente.value.trim())));
    // La hoja de reclamaciones pasa antes por la trituradora (js/trituradora.js)
    if (formulario.dataset.formulario === 'reclamacion' && !sinMovimiento.matches) await triturar(formulario);
    formulario.reset();
    formulario.classList.add('form--enviado');
    formulario.append(respuesta);
    respuesta.focus();
  });
}

// 6. Resultado
// ----------------------------------------------------------------------------

function pintarResultado(ficha) {
  const parametros = new URLSearchParams(location.search);
  const perfil = buscarPerfil(parametros.get('perfil'));
  if (!perfil) {
    location.replace('resultados.html');
    return;
  }

  // Desde la galería o los relacionados se consulta un perfil; desde el test, es el tuyo
  const esTuyo = parametros.get('origen') === 'test';
  const [articulo, ...palabras] = perfil.nombre.flat();
  const objeto = palabras.join(' ');
  const confirmado = articulo === 'Una' ? 'confirmada' : 'confirmado';
  document.title = esTuyo
    ? `${objeto[0].toUpperCase()}${objeto.slice(1)} (${confirmado})`
    : `${nombreCompleto(perfil)} | Tess`;

  $('.ficha__imagen').append(crearObjeto(perfil, 'ficha', { prioritaria: true }));
  pintarReparto($('.ficha h1'), esTuyo ? perfil.titular : perfil.nombre);
  $('.ficha__adjetivos').append(...perfil.adjetivos.map((adjetivo) => crear('li', '', adjetivo)));
  $('.ficha__frase').textContent = perfil.frase;
  $('.ficha__intro').append(crear('p', '', perfil.intro));
  $('.ficha__cuerpo').append(...perfil.cuerpo.map((parrafo) => crear('p', '', parrafo)));

  const dato = $('.ficha__dato');
  dato.style.setProperty('--giro', `${perfil.giroPostit}deg`);
  dato.classList.toggle('ficha__dato--largo', perfil.dato.length > 380);
  $('p', dato).textContent = perfil.dato;

  $('.ficha__talento p').textContent = perfil.talento;
  $('.ficha__compartir').hidden = !esTuyo;
  $('.ficha__hacer-test').hidden = esTuyo;
  $('.reclamaciones').hidden = !esTuyo;

  $('.relacionados__lista').append(...perfil.relacionados.map((id) => crearTarjeta(buscarPerfil(id))));
  ficha.hidden = false;
  if (!esTuyo) return;

  iniciarCompartir(perfil);
  // Solo al llegar del test: si se recarga la página, el sello ya está puesto y no hay confeti
  const recienTerminado = olvidarTestTerminado();
  ponerSello(perfil, recienTerminado);
}

// Parte del recuadro de la imagen que queda vacía por debajo del objeto. Cada objeto tiene su altura,
// y en móvil y tablet el sello se acerca lo que sobra (css/index.css, apartado 10).
function huecoBajoObjeto({ imagen }) {
  const [, y, ancho, giro] = imagen.ficha;
  const [w, h] = imagen.medidas;
  const angulo = Math.abs(giro * Math.PI) / 180;
  const altura = (ancho / 100) * (Math.sin(angulo) + (h / w) * Math.cos(angulo)) * (634 / 736);
  return Math.max(0, 1 - y / 100 - altura / 2);
}

// El sello cae sobre el título y, con el golpe, salta el confeti
async function ponerSello(perfil, recienTerminado) {
  const sello = $('.sello');
  $('.sello__numero', sello).textContent = numeroDeUsuario();
  sello.hidden = false;
  $('.ficha__portada').style.setProperty('--sobra', huecoBajoObjeto(perfil).toFixed(3));
  const sonido = recienTerminado && !sinMovimiento.matches ? prepararMatasuegras() : null;
  if (recienTerminado) {
    sello.classList.add('sello--espera');
    $('img', sello).loading = 'eager';
    await Promise.all([esperar(700), $('img', sello).decode().catch(() => {})]);
    sello.classList.remove('sello--espera');
  }
  if (!recienTerminado || sinMovimiento.matches) return;

  const golpe = [
    { opacity: 0, scale: 2.6 },
    { opacity: 1, scale: 0.94, offset: 0.75 },
    { opacity: 1, scale: 1 },
  ];
  await sello.animate(golpe, { duration: 420, easing: 'ease-in' }).finished;
  lanzarConfeti(sonido);
}

// Con el resultado en pantalla, el siguiente test empieza de cero. Uno a medias no se toca.
// Devuelve si se acaba de terminar un test.
function olvidarTestTerminado() {
  try {
    const { comentados } = JSON.parse(localStorage.getItem(CLAVE_TEST)) ?? {};
    if (comentados !== 4) return false;
    localStorage.removeItem(CLAVE_TEST);
  } catch {
    // Sin almacenamiento no hay nada que borrar
  }
  return true;
}

// 7. Header fijo y menú de móvil
// ----------------------------------------------------------------------------

// El header toma el fondo de la sección que tiene debajo, para que el texto no se cruce con el menú.
// Si dos secciones se juntan bajo él, --corte marca a qué altura cambia el color.
function iniciarHeader(header) {
  const secciones = [...document.querySelectorAll('main > *')];
  const colorDe = (seccion) => {
    const { backgroundColor } = getComputedStyle(seccion);
    return backgroundColor === 'rgba(0, 0, 0, 0)' ? 'var(--blanco)' : backgroundColor;
  };

  const actualizar = () => {
    const alto = header.offsetHeight;
    const visibles = secciones.filter((seccion) => {
      const { top, bottom, height } = seccion.getBoundingClientRect();
      return height > 0 && top < alto && bottom > 0;
    });
    header.classList.toggle('header--con-fondo', scrollY > 0);
    if (!visibles.length) return;

    const ultima = visibles.at(-1);
    header.style.setProperty('--color-arriba', colorDe(visibles[0]));
    header.style.setProperty('--color-abajo', colorDe(ultima));
    header.style.setProperty('--corte', `${Math.max(0, ultima.getBoundingClientRect().top)}px`);
  };

  addEventListener('scroll', actualizar, { passive: true });
  addEventListener('resize', actualizar);
  actualizar();
}

// En móvil, los enlaces del header van en un menú a pantalla completa, como en Archie.
// Se monta con los mismos enlaces del header; sin JavaScript, el header se queda como en ordenador.
// Es un <dialog>: el navegador ya se encarga del foco, de cerrarlo con Esc y de que no se use lo de detrás.
function iniciarMenu(header) {
  const nav = $('.header__nav', header);
  if (!nav) return;

  const abrir = crear('button', 'header__menu');
  abrir.type = 'button';
  abrir.setAttribute('aria-label', 'Abrir el menú');
  abrir.setAttribute('aria-haspopup', 'dialog');
  abrir.append(crear('span'), crear('span')); // dos rayas, que al abrir se cruzan en una X

  const menu = crear('dialog', 'menu');
  menu.setAttribute('aria-label', 'Menú');
  const cerrar = crear('button', 'menu__cerrar');
  cerrar.type = 'button';
  cerrar.setAttribute('aria-label', 'Cerrar el menú');
  cerrar.autofocus = true; // al abrir, el foco va a la X y no al logo
  cerrar.append(crear('span'), crear('span'));
  const arriba = crear('div', 'menu__arriba');
  arriba.append($('.header__logo', header).cloneNode(true), cerrar);

  // 01. Resultados, 02. About Tess… y el botón de «Hacer test», que sigue siendo verde
  const lista = crear('ol', 'menu__enlaces');
  [...nav.querySelectorAll('a:not(.header__boton)')].forEach((enlace, posicion) => {
    const copia = enlace.cloneNode(true);
    const numero = crear('span', '', `${String(posicion + 1).padStart(2, '0')}.`);
    numero.setAttribute('aria-hidden', 'true');
    copia.prepend(numero);
    const elemento = crear('li');
    elemento.append(copia);
    lista.append(elemento);
  });
  const centro = crear('div', 'menu__centro');
  centro.append(lista);
  const botonTest = $('.header__boton', nav);
  if (botonTest) {
    const copia = botonTest.cloneNode(true);
    copia.classList.remove('header__boton');
    centro.append(copia);
  }

  const pie = crear('div', 'menu__pie');
  const instagram = crear('a', '', 'Instagram');
  instagram.href = 'https://www.instagram.com/accounts/login/';
  instagram.target = '_blank';
  instagram.rel = 'noopener';
  instagram.append(crear('span', 'solo-lectores', ' (se abre en otra pestaña)'));
  pie.append(instagram);
  // En el test no hay footer, así que tampoco formulario
  if ($('#recomendacion')) {
    const recomendacion = crear('a', '', '¿Alguna recomendación?');
    recomendacion.href = '#recomendacion';
    pie.append(recomendacion);
  }

  // El logo y la X se quedan en su sitio, encima del header; lo que baja es el panel de los enlaces
  const panel = crear('div', 'menu__panel');
  panel.append(centro, pie);
  menu.append(panel, arriba);
  header.append(abrir);
  document.body.append(menu);
  document.documentElement.classList.add('con-menu');

  // El panel baja desde arriba como una persiana y las dos rayas se juntan y se cruzan en una X.
  // Al cerrar, todo vuelve por donde vino
  const persiana = { duration: 500, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' };
  const [raya1, raya2] = cerrar.children;
  const cruzar = (alto, giro) => [
    { transform: `translateY(${alto}) rotate(0deg)` },
    { transform: 'translateY(0) rotate(0deg)', offset: 0.45 },
    { transform: `translateY(0) rotate(${giro})` },
  ];
  const mover = (alReves) => {
    const opciones = { ...persiana, direction: alReves ? 'reverse' : 'normal', fill: alReves ? 'forwards' : 'none' };
    return Promise.all(
      [
        [panel, { translate: ['0 -100%', '0 0'] }],
        [raya1, cruzar('-0.28125rem', '45deg')],
        [raya2, cruzar('0.28125rem', '-45deg')],
      ].map(([elemento, pasos]) => {
        elemento.getAnimations().forEach((animacion) => animacion.cancel());
        return elemento.animate(pasos, opciones).finished.catch(() => {}); // si se corta a medias, no pasa nada
      }),
    );
  };
  let cerrando = false;
  const cerrarMenu = async () => {
    if (!menu.open || cerrando) return;
    cerrando = true;
    if (!sinMovimiento.matches) await mover(true);
    menu.close();
    [panel, raya1, raya2].forEach((elemento) => elemento.getAnimations().forEach((animacion) => animacion.cancel()));
    cerrando = false;
  };
  abrir.addEventListener('click', () => {
    menu.showModal();
    if (!sinMovimiento.matches) mover(false);
  });
  cerrar.addEventListener('click', cerrarMenu);
  menu.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrarMenu();
  });
  // Al ir al formulario del footer se cierra en el acto, para que la página pueda bajar
  menu.addEventListener('click', ({ target }) => {
    if (target.closest('a[href^="#"]')) menu.close();
  });
  // Si la pantalla se ensancha (al girar la tableta, por ejemplo), vuelve el header normal
  matchMedia('(width < 36rem)').addEventListener('change', ({ matches }) => {
    if (!matches) menu.close();
  });
}

// 8. Caracol del footer
// ----------------------------------------------------------------------------

// Camina por el borde del footer a la velocidad de un caracol de verdad: 1 mm por segundo.
// La distancia es la de toda la visita, aunque se cambie de página.
const CM_POR_SEGUNDO = 0.1;
const PIXELES_POR_CM = 96 / 2.54;

function iniciarInforme(footer) {
  let segundos = 0;
  try {
    segundos = Number(sessionStorage.getItem('tess-visita')) || 0;
  } catch {
    // Sin almacenamiento, cada página cuenta por su lado
  }

  const caracol = crear('img', 'footer__caracol');
  caracol.alt = '';
  const informe = crear('p', 'footer__informe');
  let mirando = false;

  const pintar = () => {
    const distancia = segundos * CM_POR_SEGUNDO;
    const texto = distancia < 100 ? `${Math.floor(distancia)} cm` : `${(distancia / 100).toFixed(2).replace('.', ',')} m`;
    informe.textContent = `Durante su visita, el caracol ha recorrido ${texto}.`;

    // Al llegar al final del borde, da la vuelta
    const recorrido = Math.max(1, footer.clientWidth - caracol.offsetWidth);
    const tramo = (distancia * PIXELES_POR_CM) % (recorrido * 2);
    const deVuelta = tramo > recorrido;
    const ruta = `media/caracol-${mirando ? 'mira-' : ''}${deVuelta ? 'izquierda' : 'derecha'}.webp`;
    if (caracol.getAttribute('src') !== ruta) caracol.src = ruta;
    caracol.style.translate = `${deVuelta ? recorrido * 2 - tramo : tramo}px`;
  };
  // Si el ratón se posa encima, se para y mira
  const mirar = (valor) => {
    mirando = valor;
    pintar();
  };

  if (footer) {
    footer.append(caracol, informe);
    // Sale ya en su sitio, sin recorrer de golpe lo andado en otras páginas
    caracol.style.transition = 'none';
    pintar();
    caracol.getBoundingClientRect();
    caracol.style.transition = '';
    caracol.addEventListener('mouseenter', () => mirar(true));
    caracol.addEventListener('mouseleave', () => mirar(false));
  }
  setInterval(() => {
    if (document.hidden || mirando) return;
    segundos += 1;
    try {
      sessionStorage.setItem('tess-visita', segundos);
    } catch {
      // Se sigue contando en esta página
    }
    if (footer) pintar();
  }, 1000);
}

// 9. Intento de fuga
// ----------------------------------------------------------------------------

// Si el ratón sale por arriba, como para cerrar la pestaña, aparece un post-it. Una vez por visita.
// Se queda hasta que el ratón vuelve y, un poco después, se despega.
const ESPERA_FUGA = 3000; // al abrir la página, para que no salga nada más entrar
const PERMANENCIA_FUGA = 2500;

function iniciarFuga() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  try {
    if (sessionStorage.getItem('tess-fuga')) return;
  } catch {
    // Sin almacenamiento puede salir una vez en cada página
  }
  const desde = Date.now();

  const alSalir = (evento) => {
    const haciaArriba = !evento.relatedTarget && evento.clientY <= 0;
    const ocupado = $('dialog[open]') || (carga && !carga.hidden);
    if (!haciaArriba || ocupado || Date.now() - desde < ESPERA_FUGA) return;
    document.removeEventListener('mouseout', alSalir);
    recordar('tess-fuga');

    const postit = crear('p', 'postit fuga', '¿Ya se va? El caracol aún no ha terminado su informe.');
    postit.setAttribute('role', 'status');
    postit.style.setProperty('--x', `${Math.round(evento.clientX)}px`);
    document.body.append(postit);
    if (!sinMovimiento.matches) {
      postit.animate(
        [{ opacity: 0, scale: 1.15, rotate: '4deg' }, { opacity: 1, scale: 1, rotate: '-3deg' }],
        { duration: 350, easing: 'cubic-bezier(0.3, 1.4, 0.6, 1)' },
      );
    }

    document.documentElement.addEventListener('mouseenter', async () => {
      await esperar(PERMANENCIA_FUGA);
      const salida = sinMovimiento.matches ? [] : [{ opacity: 0, translate: '0 -1.5rem', rotate: '-8deg' }];
      await postit.animate(salida, { duration: 450, easing: 'ease-in' }).finished;
      postit.remove();
    }, { once: true });
  };
  document.addEventListener('mouseout', alSalir);
}

function recordar(clave) {
  try {
    sessionStorage.setItem(clave, '1');
  } catch {
    // Igual que arriba
  }
}

// 10. Logo del footer
// ----------------------------------------------------------------------------

// En Inicio, el logo del footer no recarga la página: sube hasta arriba despacio.
// Si el usuario mueve la rueda o toca la pantalla, la subida se para y manda él.
function iniciarSubida(logo) {
  const ruta = (direccion) => direccion.replace(/index\.html$/, '');
  if (!logo || ruta(new URL(logo.href).pathname) !== ruta(location.pathname)) return;

  logo.addEventListener('click', (evento) => {
    evento.preventDefault();
    const conTeclado = evento.detail === 0;
    const terminar = () => {
      removeEventListener('wheel', parar);
      removeEventListener('touchstart', parar);
      if (conTeclado) $('body > .header a')?.focus({ preventScroll: true });
    };
    let parada = false;
    const parar = () => {
      parada = true;
      terminar();
    };

    if (sinMovimiento.matches) {
      scrollTo(0, 0);
      terminar();
      return;
    }

    const desde = scrollY;
    const duracion = Math.min(2200, 900 + desde / 4);
    const inicio = performance.now();
    addEventListener('wheel', parar, { passive: true });
    addEventListener('touchstart', parar, { passive: true });

    const paso = (ahora) => {
      if (parada) return;
      const t = Math.min(1, (ahora - inicio) / duracion);
      const curva = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; // arranca y frena suave
      scrollTo(0, desde * (1 - curva));
      if (t < 1) requestAnimationFrame(paso);
      else terminar();
    };
    requestAnimationFrame(paso);
  });
}

// 11. Inicio de cada página
// ----------------------------------------------------------------------------

const fondo = $('.fondo__objetos');
const galeria = $('.galeria__lista');
const ficha = $('.ficha');
const carga = $('.carga');

if (fondo) {
  pintarFondo(fondo);
  iniciarEmpuje(fondo);
}
if (galeria) galeria.append(...PERFILES.map(crearTarjeta));
if (ficha) pintarResultado(ficha);
if (carga) iniciarCarga(carga);
iniciarParallax();
document.querySelectorAll('[data-formulario]').forEach(iniciarFormulario);
iniciarInforme($('.footer')); // en el test no hay footer, pero el tiempo también cuenta
if (!$('.test')) iniciarHeader($('body > .header'));
iniciarMenu($('body > .header'));
iniciarFuga();
iniciarSubida($('.footer__logo'));
