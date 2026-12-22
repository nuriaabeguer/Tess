// CONFETI
// Dos cañones lo disparan desde las esquinas de abajo al llegar al resultado después de hacer el test

const COLORES_CONFETI = ['#fcf496', '#fcf496', '#686852', '#1c1c1c'];
const FRENO_AIRE = 0.0022;

// Se carga antes del golpe del sello, para que suene justo con el disparo
function prepararMatasuegras() {
  const sonido = new Audio('media/confeti.m4a');
  sonido.preload = 'auto';
  sonido.volume = 0.5;
  return sonido;
}

function lanzarConfeti(sonido) {
  if (sinMovimiento.matches) return;
  // Si el navegador no deja sonar sin un clic en esta página, el confeti sale en silencio
  if (!document.hidden) sonido?.play().catch(() => {});

  const lienzo = crear('canvas', 'confeti');
  const pincel = lienzo.getContext('2d');
  const densidad = Math.min(2, devicePixelRatio);
  const ancho = innerWidth;
  const alto = innerHeight;
  lienzo.width = ancho * densidad;
  lienzo.height = alto * densidad;
  lienzo.setAttribute('aria-hidden', 'true');
  pincel.scale(densidad, densidad);
  document.body.append(lienzo);

  // Cada papel sale de una esquina con la fuerza justa para llegar a una altura y una distancia al azar
  const caida = 0.32 * Math.max(0.8, alto / 900); // velocidad máxima al caer, en píxeles por milisegundo
  // La referencia es un portátil de 14 pulgadas (1512 × 860): ahí salen 320 papeles a su tamaño normal.
  // En pantallas más grandes los papeles crecen un poco y salen más, para que llenen igual;
  // en móvil no se encogen, y nunca salen menos de 150.
  const escala = Math.min(1.3, Math.max(1, ancho / 1512));
  const pantallas = (ancho * alto) / (1512 * 860);
  const cantidad = Math.round(Math.min(560, Math.max(150, (320 * pantallas) / escala)));
  let papeles = Array.from({ length: cantidad }, (_, i) => {
    const izquierda = i % 2 === 0;
    const altura = azar(0.35, 0.95) * alto;
    const distancia = azar(0.03, 0.7) * ancho;
    return {
      x: izquierda ? -10 : ancho + 10,
      y: alto + 10,
      vx: distancia * FRENO_AIRE * (izquierda ? 1 : -1),
      vy: -(altura * FRENO_AIRE + caida * 2.2),
      caida: caida * azar(0.8, 1.2),
      espera: azar(0, 350), // el disparo no sale todo de golpe
      ancho: azar(7, 13) * escala,
      alto: azar(10, 20) * escala,
      vaiven: azar(0.02, 0.07),
      fase: azar(0, Math.PI * 2),
      giro: azar(0, Math.PI * 2),
      velocidadGiro: azar(-0.006, 0.006),
      color: COLORES_CONFETI[Math.floor(azar(0, COLORES_CONFETI.length))],
    };
  });

  let antes = performance.now();
  const paso = (ahora) => {
    const tiempo = Math.min(40, ahora - antes);
    antes = ahora;
    pincel.clearRect(0, 0, ancho, alto);

    papeles.forEach((papel) => {
      papel.espera -= tiempo;
      if (papel.espera > 0) return;
      // El aire frena el impulso hasta que el papel cae a velocidad constante, balanceándose
      papel.vx -= papel.vx * FRENO_AIRE * tiempo;
      papel.vy += (papel.caida - papel.vy) * FRENO_AIRE * tiempo;
      papel.fase += 0.003 * tiempo;
      papel.x += (papel.vx + Math.sin(papel.fase) * papel.vaiven) * tiempo;
      papel.y += papel.vy * tiempo;
      papel.giro += papel.velocidadGiro * tiempo;
      pincel.save();
      pincel.translate(papel.x, papel.y);
      pincel.rotate(papel.giro);
      pincel.scale(1, Math.cos(papel.fase * 2)); // el papel se da la vuelta al caer
      pincel.fillStyle = papel.color;
      pincel.fillRect(-papel.ancho / 2, -papel.alto / 2, papel.ancho, papel.alto);
      pincel.restore();
    });

    papeles = papeles.filter((papel) => papel.vy < 0 || papel.y < alto + 30);
    if (papeles.length) requestAnimationFrame(paso);
    else lienzo.remove();
  };
  requestAnimationFrame(paso);
}
