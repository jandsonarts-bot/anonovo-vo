// Função serverless do Vercel — guarda as confirmações no Upstash Redis (plano gratuito)
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const IDS = ["jandson","cynthia","jane","jeninho","jessica","elisangela","ailton","eliana","luciana","claudio","pedro","luiz","angela"];
const KEY = "anonovo2027";

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error("redis " + r.status);
  return (await r.json()).result;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!URL_ || !TOKEN) return res.status(500).json({ error: "banco não configurado" });
  try {
    if (req.method === "GET") {
      const flat = (await redis(["HGETALL", KEY])) || [];
      const data = {};
      for (let i = 0; i < flat.length; i += 2) if (IDS.includes(flat[i])) data[flat[i]] = flat[i + 1];
      return res.status(200).json({ data });
    }
    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const { id, status } = body;
      if (!IDS.includes(id) || !["yes", "no", ""].includes(status)) return res.status(400).json({ error: "dados inválidos" });
      if (status === "") await redis(["HDEL", KEY, id]);
      else await redis(["HSET", KEY, id, status]);
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: "método não permitido" });
  } catch (e) {
    return res.status(500).json({ error: "erro no servidor" });
  }
};
