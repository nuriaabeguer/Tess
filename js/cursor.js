// CURSOR
// La flecha y la mano se dibujan aquí, con la ficha pegada, y el cursor del sistema se esconde.
// Así es el mismo dibujo el que se mueve y el que se duerme: nunca se ven dos.
// Solo con ratón y sin «reducir movimiento» (la misma condición que en css/index.css).

const PACIENCIA_CURSOR = 4000;
const PULSO = 4; // por debajo de estos píxeles no cuenta como movimiento
const RITMO_ZETAS = 850;

function iniciarCursor() {
  const cursor = crear('div', 'cursor');
  cursor.setAttribute('aria-hidden', 'true');
  const dibujos = ['cursor', 'cursor-mano'].map((nombre) => {
    const dibujo = crear('img', `cursor__dibujo cursor__dibujo--${nombre === 'cursor' ? 'flecha' : 'mano'}`);
    dibujo.alt = '';
    dibujo.src = `media/${nombre}-2x.png`;
    return dibujo;
  });
  const ficha = crear('span', 'cursor__ficha');
  const texto = crear('span', 'cursor__texto');
  ficha.append(texto);
  cursor.append(...dibujos, ficha);
  document.body.append(cursor);

  // Último sitio en el que se movió de verdad
  let x = -100;
  let y = -100;
  let encima = null; // el elemento que hay debajo del ratón
  let dormido = false;
  let etiqueta = ''; // hasta saber el número, la ficha no sale
  let sueno;
  let zetas;

  const escribe = () => encima?.closest('input:not([type="radio"]), textarea');

  const presentar = () => {
    [ficha, texto].forEach((elemento) => elemento.getAnimations().forEach((animacion) => animacion.cancel()));
    texto.textContent = etiqueta;
    ficha.hidden = !etiqueta;
  };
  numeroDeUsuario().then((numero) => {
    etiqueta = `Usuario Nº ${numero}`;
    presentar();
  });

  // Al dormirse, el texto se funde y la ficha se estira hasta su nuevo ancho, sin saltos
  const anotarInactivo = () => {
    texto.animate({ opacity: [1, 0] }, { duration: 400, easing: 'ease', fill: 'forwards' }).onfinish = () => {
      if (!dormido) return;
      const antes = ficha.offsetWidth;
      texto.textContent = 'Inactivo. Se hará constar.';
      ficha.animate({ width: [`${antes}px`, `${ficha.offsetWidth}px`] }, { duration: 700, easing: 'ease-in-out' });
      texto.animate({ opacity: [0, 1] }, { duration: 500, delay: 300, easing: 'ease', fill: 'both' });
    };
  };

  const soltarZeta = () => {
    const zeta = crear('span', 'cursor__zeta', 'z');
    cursor.append(zeta);
    zeta.animate(
      [
        { transform: 'translate(0, 6px) scale(0.6)', opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { transform: `translate(${azar(8, 28)}px, -52px) scale(1.5) rotate(14deg)`, opacity: 0 },
      ],
      { duration: 2400, easing: 'ease-out' },
    ).onfinish = () => zeta.remove();
  };

  const dormir = () => {
    // No se duerme mientras se escribe, con el popup abierto, si pasa el caracol inspector o fuera de la página
    if (!encima || escribe() || document.hidden || $('dialog[open], .inspector')) {
      vigilar();
      return;
    }
    dormido = true;
    document.documentElement.classList.add('cursor-dormido');
    anotarInactivo();
    zetas = setInterval(soltarZeta, RITMO_ZETAS);
  };
  const vigilar = () => {
    clearTimeout(sueno);
    sueno = setTimeout(dormir, PACIENCIA_CURSOR);
  };
  const despertar = () => {
    vigilar();
    if (!dormido) return;
    dormido = false;
    clearInterval(zetas);
    cursor.querySelectorAll('.cursor__zeta').forEach((zeta) => zeta.remove());
    document.documentElement.classList.remove('cursor-dormido');
    presentar();
  };

  // Mano sobre lo que se pulsa y cursor de escribir, el del sistema, en los campos de texto
  const mirar = (elemento) => {
    encima = elemento;
    cursor.classList.toggle('cursor--mano', Boolean(encima.closest('a, button, .test__casilla')));
    cursor.classList.toggle('cursor--escribe', Boolean(escribe()));
  };
  // Al hacer scroll cambia lo que hay debajo aunque el ratón no se mueva
  addEventListener('pointerover', (evento) => {
    if (evento.pointerType === 'mouse' && encima) mirar(evento.target);
  }, { passive: true });

  addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    const { clientX, clientY } = evento;
    // Con el ratón quieto, el navegador también avisa si cambia algo debajo, a veces con otros decimales
    const seMueve = Math.hypot(clientX - x, clientY - y) >= PULSO;
    if (dormido && !seMueve) return;
    const vuelve = !encima;
    mirar(evento.target);
    cursor.style.translate = `${Math.round(clientX)}px ${Math.round(clientY)}px`;
    // Cerca de los bordes, la ficha se pasa al otro lado
    cursor.classList.toggle('cursor--izquierda', clientX > innerWidth - 240);
    cursor.classList.toggle('cursor--arriba', clientY > innerHeight - 70);
    if (vuelve) {
      document.documentElement.classList.add('cursor-propio');
      cursor.classList.add('cursor--dentro');
      presentar();
    }
    if (!seMueve) return;
    [x, y] = [clientX, clientY];
    despertar();
  }, { passive: true });
  ['pointerdown', 'keydown', 'wheel', 'scroll'].forEach((tipo) => addEventListener(tipo, despertar, { passive: true }));
  document.documentElement.addEventListener('mouseleave', () => {
    encima = null;
    despertar();
    cursor.classList.remove('cursor--dentro');
  });
}

if (matchMedia('(hover: hover) and (pointer: fine)').matches && !sinMovimiento.matches) iniciarCursor();
