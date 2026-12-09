// Salvataggio del piano ferie su Upstash Redis.
// Variabili d'ambiente richieste su Vercel:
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
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || 'redis error ' + r.status);
  return j;
}

export default async function handler(req, res) {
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
    return res.status(500).json({ error: String(e.message || e) });
  }
}
