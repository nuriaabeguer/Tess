// CONTADOR DE USUARIOS
// Se ejecuta en Vercel, no en el navegador. Suma uno a la cuenta y devuelve el número que toca.
// Solo se guarda la cuenta: ningún dato de quien entra.
// Las claves de la base de datos las pone Vercel al conectarla y nunca están en el repositorio.

const URL_BASE = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const CLAVE = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

// Las versiones de prueba llevan su propia cuenta, para no gastar números de la web publicada
const CUENTA = process.env.VERCEL_ENV === 'production' ? 'tess-usuarios' : 'tess-pruebas';

const ROBOTS = /bot|crawl|spider|screenshot|headless|preview/i;

module.exports = async (peticion, respuesta) => {
  respuesta.setHeader('Cache-Control', 'no-store');

  if (peticion.method !== 'POST') return respuesta.status(405).json({ error: 'Solo se admite POST' });

  // Solo cuentan las personas, y solo desde la propia web
  const { 'sec-fetch-site': origen = 'same-origin', 'user-agent': navegador = '' } = peticion.headers;
  if (origen !== 'same-origin' || ROBOTS.test(navegador)) return respuesta.status(403).json({ error: 'No se cuenta' });

  if (!URL_BASE || !CLAVE) return respuesta.status(503).json({ error: 'Falta conectar la base de datos' });

  try {
    // INCR suma y devuelve en un solo paso: dos personas a la vez nunca reciben el mismo número
    const contestacion = await fetch(`${URL_BASE}/incr/${CUENTA}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${CLAVE}` },
    });
    const { result } = await contestacion.json();
    if (!Number.isInteger(result)) throw new Error('Respuesta inesperada');
    return respuesta.status(200).json({ numero: result });
  } catch {
    return respuesta.status(502).json({ error: 'La base de datos no responde' });
  }
};
