// TRITURADORA
// La hoja de reclamaciones baja hasta el botón «Enviar», que se la traga y la saca por debajo hecha tiras

const MARGEN_HOJA = 20; // papel alrededor de los campos, en píxeles
const ANCHO_TIRA = 26;
const DURACION_TRITURADO = 1500;

// Una copia de los campos con lo que se ha escrito, sin nada que la haga funcionar como formulario
function copiarHoja(campos) {
  const hoja = crear('div', 'trituradora__hoja');
  const copia = campos.cloneNode(true);
  copia.querySelectorAll('[id], [name], [for]').forEach((elemento) => {
    ['id', 'name', 'for', 'required'].forEach((atributo) => elemento.removeAttribute(atributo));
  });
  // Con form="" no pertenece al formulario: ni se valida ni se borra al vaciarlo
  copia.querySelectorAll('input, textarea').forEach((campo) => campo.setAttribute('form', ''));
  hoja.append(copia);
  return hoja;
}

async function triturar(formulario) {
  const campos = $('.form__campos', formulario);
  const boton = $('.form__boton', formulario);
  const ancho = campos.offsetWidth;
  const alto = campos.offsetHeight + MARGEN_HOJA * 2;
  const hasta = boton.offsetTop - campos.offsetTop + MARGEN_HOJA; // de la parte de arriba de la hoja al botón
  const escala = (ancho * 0.92) / (ancho + MARGEN_HOJA * 2); // la hoja tiene que caber en el botón

  const trituradora = crear('div', 'trituradora');
  trituradora.setAttribute('aria-hidden', 'true');
  trituradora.inert = true;
  trituradora.style.setProperty('--margen-hoja', `${MARGEN_HOJA}px`);
  const entrada = crear('div', 'trituradora__entrada');
  const salida = crear('div', 'trituradora__salida');
  entrada.style.height = `${boton.offsetTop}px`;
  salida.style.top = `${boton.offsetTop + boton.offsetHeight}px`;
  salida.style.scale = escala;
  trituradora.append(entrada, salida);

  const hoja = copiarHoja(campos);
  entrada.append(hoja);

  // Cada tira es la hoja entera recortada a su columna, así lleva su trozo de texto
  const cantidad = Math.round(ancho / ANCHO_TIRA);
  const tiras = Array.from({ length: cantidad }, (_, i) => {
    const tira = copiarHoja(campos);
    const centro = ((i + 0.5) / cantidad) * 100;
    // Entre tira y tira falta un poco de papel, para que se vea el corte
    tira.style.clipPath = `inset(0 calc(${100 - ((i + 1) / cantidad) * 100}% + 2px) 0 calc(${(i / cantidad) * 100}% + 2px))`;
    tira.style.transformOrigin = `${centro}% 0`;
    salida.append(tira);
    return tira;
  });

  formulario.classList.add('form--triturando');
  formulario.append(trituradora);
  boton.focus({ preventScroll: true });
  boton.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

  // 1. La hoja se despega y baja hasta tocar el botón
  const apoyada = hasta - alto * escala;
  const mover = (y, tamano = escala) => `translateY(${y}px) scale(${tamano})`;
  await hoja.animate(
    [
      { transform: mover(0, 1), backgroundColor: 'transparent' },
      { transform: mover(0), backgroundColor: 'var(--amarillo)', offset: 0.45, easing: 'ease-in' },
      { transform: mover(apoyada), backgroundColor: 'var(--amarillo)' },
    ],
    { duration: 900, easing: 'ease-out', fill: 'forwards' },
  ).finished;

  // 2. Se estudia con detenimiento
  await esperar(450);

  // 3. Entra por arriba y sale por abajo a la misma velocidad, con un atasco a mitad
  const avance = [[0, 0], [0.4, 0.45], [0.56, 0.42], [0.62, 0.45], [1, 1]];
  const tiempos = { duration: DURACION_TRITURADO, fill: 'forwards' };
  boton.animate(
    { transform: ['translate(-1.5px, 0)', 'translate(1.5px, 1px)', 'translate(-1px, -1px)', 'translate(1.5px, 0)'] },
    { duration: 110, iterations: Math.round(DURACION_TRITURADO / 110) },
  );
  tiras.forEach((tira, i) => {
    const giro = (0.5 - i / (cantidad - 1)) * 5 + azar(-2.2, 2.2); // se abren un poco hacia los lados
    tira.animate(
      avance.map(([offset, parte]) => ({
        offset,
        transform: `translateY(${alto * (parte - 1)}px) rotate(${giro * parte}deg)`,
      })),
      tiempos,
    );
  });
  await hoja.animate(
    avance.map(([offset, parte]) => ({ offset, transform: mover(apoyada + alto * escala * parte) })),
    tiempos,
  ).finished;

  entrada.remove();

  // 4. Las tiras se sueltan y caen cada una por su lado
  const caidas = tiras.map(
    (tira) =>
      tira.animate(
        [
          { opacity: 1 },
          { opacity: 1, offset: 0.5 },
          {
            opacity: 0,
            transform: `translate(${azar(-14, 14)}px, ${azar(160, 300)}px) rotate(${azar(-9, 9)}deg)`,
          },
        ],
        { duration: azar(700, 1000), delay: azar(0, 300), easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'forwards' },
      ).finished,
  );
  // La respuesta no espera a que caiga la última tira
  Promise.all(caidas).then(async () => {
    await boton.animate({ opacity: [1, 0] }, 300).finished;
    trituradora.remove();
    formulario.classList.remove('form--triturando');
  });
  await esperar(350);
}
