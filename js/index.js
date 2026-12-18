// TESS
// 1. Utilidades  2. Fondo de objetos  3. Tarjetas  4. Carga  5. Formularios  6. Resultado  7. Header fijo
// 8. Inicio de cada página

// El test tiene su propio archivo: js/test.js

// 1. Utilidades
// ----------------------------------------------------------------------------

const CLAVE_TEST = 'tess-test'; // progreso del test guardado en el navegador

const $ = (selector, raiz = document) => raiz.querySelector(selector);

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto) elemento.textContent = texto;
  return elemento;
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
    contenedor.append(objeto);
  });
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
  const total = imagenes.length;
  let cargadas = 0;

  const cerrar = () => {
    carga.hidden = true;
  };
  const avanzar = () => {
    cargadas += 1;
    porcentaje.textContent = `${Math.round((cargadas / total) * 100)}%`;
    if (cargadas === total) setTimeout(cerrar, 600);
  };

  carga.hidden = false;
  $('.carga__cerrar', carga).addEventListener('click', cerrar);
  imagenes.forEach((imagen) => {
    if (imagen.complete) return avanzar();
    imagen.addEventListener('load', avanzar, { once: true });
    imagen.addEventListener('error', avanzar, { once: true });
  });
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
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const primerError = campos.filter(pintarError)[0];
    if (primerError) {
      primerError.focus();
      return;
    }

    const respuesta = crear('div', 'form__respuesta');
    respuesta.tabIndex = -1;
    respuesta.append(
      crear('p', '', RESPUESTAS_FORMULARIO[formulario.dataset.formulario]),
      crear('p', '', opinarSobreFuente(formulario.elements.fuente.value.trim())),
    );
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
  document.title = `${nombreCompleto(perfil)} | Tess`;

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
  if (esTuyo) olvidarTestTerminado();
}

// Con el resultado en pantalla, el siguiente test empieza de cero. Uno a medias no se toca.
function olvidarTestTerminado() {
  try {
    const { comentados } = JSON.parse(localStorage.getItem(CLAVE_TEST)) ?? {};
    if (comentados === 4) localStorage.removeItem(CLAVE_TEST);
  } catch {
    // Sin almacenamiento no hay nada que borrar
  }
}

// 7. Header fijo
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

// 8. Inicio de cada página
// ----------------------------------------------------------------------------

const fondo = $('.fondo__objetos');
const galeria = $('.galeria__lista');
const ficha = $('.ficha');
const carga = $('.carga');

if (fondo) pintarFondo(fondo);
if (galeria) galeria.append(...PERFILES.map(crearTarjeta));
if (ficha) pintarResultado(ficha);
if (carga) iniciarCarga(carga);
document.querySelectorAll('[data-formulario]').forEach(iniciarFormulario);
if (!$('.test')) iniciarHeader($('body > .header'));
