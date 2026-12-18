// Las 20 preguntas, en bloques de 5. Cada fila es una línea del título en escritorio.
// «letra» es la que suma al responder «Mucho». La pregunta con «clave» decide si el bloque empata.

const PREGUNTAS = [
  // Bloque 1: energía social (E / I)
  { letra: 'E', titulo: [['¿Cuánto', 'disfrutas', 'al'], ['socializar', 'con gente', 'nueva?']] },
  { letra: 'I', clave: true, titulo: [['¿Necesitas', 'estar', 'a solas'], ['para', 'recuperar', 'energía?']] },
  { letra: 'E', titulo: [['¿Disfrutas', 'participando'], ['en', 'conversaciones', 'de grupo?']] },
  { letra: 'I', titulo: [['¿Prefieres', 'un plan'], ['tranquilo', 'a una', 'fiesta?']] },
  { letra: 'E', titulo: [['¿Sueles', 'dar el', 'primer paso'], ['para', 'conocer', 'a alguien?']] },

  // Bloque 2: forma de percibir (S / N)
  { letra: 'S', titulo: [['¿Confías', 'más en', 'la experiencia'], ['que', 'en la', 'intuición?']] },
  { letra: 'N', titulo: [['¿Te pierdes', 'a menudo'], ['imaginando', 'posibilidades?']] },
  { letra: 'S', titulo: [['¿Te aburren', 'las'], ['conversaciones', 'muy', 'teóricas?']] },
  { letra: 'N', clave: true, titulo: [['¿Te atraen', 'más', 'las ideas'], ['que', 'los', 'hechos?']] },
  { letra: 'N', titulo: [['¿Tiendes', 'a', 'buscar'], ['segundas', 'lecturas?']] },

  // Bloque 3: forma de decidir (T / F)
  { letra: 'F', clave: true, titulo: [['¿Te guías', 'más por', 'lo que'], ['sientes', 'que por', 'los datos?']] },
  { letra: 'F', titulo: [['¿Te afectan', 'mucho'], ['las emociones', 'de los', 'demás?']] },
  { letra: 'T', titulo: [['¿Te incomoda', 'que'], ['alguien', 'llore', 'delante de ti?']] },
  { letra: 'F', titulo: [['¿Te emocionan', 'las'], ['historias', 'de', 'desconocidos?']] },
  { letra: 'T', titulo: [['¿Valoras', 'más', 'la eficacia'], ['que', 'el buen', 'ambiente?']] },

  // Bloque 4: organización y flexibilidad (J / P)
  { letra: 'J', clave: true, titulo: [['¿Prefieres', 'organizar', 'tus'], ['planes', 'con', 'antelación?']] },
  { letra: 'P', titulo: [['¿Dejas', 'las cosas', 'para'], ['el último', 'momento?']] },
  { letra: 'P', titulo: [['¿Te gusta', 'improvisar'], ['sobre', 'la', 'marcha?']] },
  { letra: 'J', titulo: [['¿Te relaja', 'terminar', 'las'], ['tareas', 'antes de', 'descansar?']] },
  { letra: 'P', titulo: [['¿Te agobian', 'los'], ['horarios', 'muy', 'cerrados?']] },
];

// Aparecen al cerrar cada bloque, según la letra ganadora
const COMENTARIOS = {
  E: 'Veo que el silencio no es precisamente tu hábitat natural. Interesante.',
  I: 'Ah, eres de los que necesitan cargar la batería social en modo avión. Anotado.',
  S: 'Vale, tenemos a alguien que vive en el planeta Tierra. Qué refrescante.',
  N: 'Tú ves una farola y acabas cuestionándote el sentido de la existencia. Ya veo...',
  T: 'Veo que las opiniones sin argumentos te producen urticaria.',
  F: 'Tú no tomas decisiones, organizas una cumbre emocional. Me lo apunto.',
  J: 'Tienes pinta de tener un plan B para cuando falla el plan A de tu plan B.',
  P: 'Improvisar no es un método. Aunque contigo parece que sí.',
};

const ANTES_DEL_RESULTADO = 'Un momento.\n\nVoy a fingir que esto requiere un análisis muy complejo...';
