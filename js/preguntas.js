// Las 20 preguntas, en bloques de 5. Cada fila es una línea del título en escritorio.
// «letra» es la que suma al responder «Mucho».

const PREGUNTAS = [
  // Bloque 1: energía social (E / I)
  { letra: 'E', titulo: [['¿Cuánto', 'disfrutas', 'al'], ['socializar', 'con gente', 'nueva?']] },
  { letra: 'I', titulo: [['¿Necesitas', 'estar', 'a solas'], ['para', 'recuperar', 'energía?']] },
  { letra: 'E', titulo: [['¿Disfrutas', 'participando'], ['en', 'conversaciones', 'de grupo?']] },
  { letra: 'I', titulo: [['¿Prefieres', 'un plan'], ['tranquilo', 'a una', 'fiesta?']] },
  { letra: 'E', titulo: [['¿Sueles', 'compartir'], ['lo que', 'te', 'ocurre?']] },

  // Bloque 2: forma de percibir (S / N)
  { letra: 'S', titulo: [['¿Te fijas', 'en los', 'pequeños'], ['detalles', 'allá donde', 'vas?']] },
  { letra: 'N', titulo: [['¿Sueles', 'imaginar', 'las'], ['diferentes', 'posibilidades?']] },
  { letra: 'S', titulo: [['¿Recuerdas', 'todos los'], ['detalles', 'de una', 'experiencia?']] },
  { letra: 'N', titulo: [['¿Te interesa', 'entender'], ['el porqué', 'de las', 'cosas?']] },
  { letra: 'N', titulo: [['¿Tiendes', 'a', 'buscar'], ['segundas', 'lecturas?']] },

  // Bloque 3: forma de decidir (T / F)
  { letra: 'T', titulo: [['¿Priorizas', 'la', 'lógica'], ['en', 'decisiones', 'difíciles?']] },
  { letra: 'F', titulo: [['¿Te preocupa', 'cómo', 'afectan'], ['tus palabras', 'a los', 'demás?']] },
  { letra: 'T', titulo: [['¿Escuchas', 'todas', 'las'], ['versiones', 'antes', 'de juzgar?']] },
  { letra: 'F', titulo: [['¿Antepones', 'el', 'bienestar'], ['de los demás', 'al', 'tuyo?']] },
  { letra: 'T', titulo: [['¿Prefieres', 'una', 'decisión'], ['justa', 'aunque no', 'guste?']] },

  // Bloque 4: organización y flexibilidad (J / P)
  { letra: 'J', titulo: [['¿Prefieres', 'organizar', 'tus'], ['planes', 'con', 'antelación?']] },
  { letra: 'P', titulo: [['¿Procrastinas', 'si no', 'sabes'], ['cómo', 'organizar', 'la tarea?']] },
  { letra: 'P', titulo: [['¿Disfrutas', 'improvisando', 'si'], ['no sale', 'como', 'esperabas?']] },
  { letra: 'J', titulo: [['¿Te relaja', 'terminar', 'las'], ['tareas', 'antes de', 'descansar?']] },
  { letra: 'P', titulo: [['¿Te gusta', 'improvisar'], ['sobre', 'la', 'marcha?']] },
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
