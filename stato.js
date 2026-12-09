// Salvataggio del piano ferie su Upstash Redis.
// Variabili d'ambiente richieste su Vercel:
//   APP_PASSWORD               password di accesso condivisa
//   UPSTASH_REDIS_REST_URL     (la aggiunge l'integrazione Upstash)
//   UPSTASH_REDIS_REST_TOKEN   (la aggiunge l'integrazione Upstash)
const KEY = 'piano-ferie:stato';

async function redis(command) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  return r.json();
}

export default async function handler(req, res) {
  if (!process.env.APP_PASSWORD || req.headers['x-password'] !== process.env.APP_PASSWORD) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  try {
    if (req.method === 'GET') {
      const j = await redis(['GET', KEY]);
      return res.status(200).json({ dati: j.result || null });
    }
    if (req.method === 'POST') {
      const body = req.body || {};
      const txt = typeof body.dati === 'string' ? body.dati : JSON.stringify(body.dati || {});
      await redis(['SET', KEY, txt]);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: 'server error' });
  }
}
