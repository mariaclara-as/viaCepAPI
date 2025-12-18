import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const cepRaw = String(req.query.cep ?? "");
  const cep = cepRaw.replace(/\D/g, "");

  if (!/^\d{8}$/.test(cep)) {
    return res.status(400).json({ error: "CEP inválido. Use 8 dígitos." });
  }

  const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
    headers: { Accept: "application/json" }
  });

  const data = await r.json();

  if (!r.ok) return res.status(r.status).json({ error: "Erro ao consultar ViaCEP." });
  if (data?.erro) return res.status(404).json({ error: "CEP não encontrado.", erro: true });

  // cache no CDN da Vercel (opcional)
  res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate=604800");
  return res.status(200).json(data);
}
