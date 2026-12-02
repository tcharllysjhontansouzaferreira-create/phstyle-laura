const PRODUCTS = [
  { name: "Tênis essencial", price: "R$ 199,90" },
  { name: "Bolsa urbana", price: "R$ 149,90" },
  { name: "Garrafa minimal", price: "R$ 79,90" }
];

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "https://phstyle.netlify.app",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};

export default async (request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return Response.json({ error: "Método não permitido." }, { status: 405, headers: corsHeaders });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "A Laura ainda não foi configurada no servidor." }, { status: 503, headers: corsHeaders });
  }

  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: "Envie uma mensagem válida." }, { status: 400, headers: corsHeaders }); }

  const message = typeof body.message === "string" ? body.message.trim().slice(0, 1200) : "";
  if (!message) {
    return Response.json({ error: "Digite uma mensagem para a Laura." }, { status: 400, headers: corsHeaders });
  }

  const history = Array.isArray(body.history) ? body.history.slice(-8).filter(item =>
    item && ["user", "assistant"].includes(item.role) && typeof item.content === "string"
  ).map(item => ({ role: item.role, content: item.content.slice(0, 1200) })) : [];

  const instructions = `Você é Laura, assistente virtual da PH Style. Fale sempre em português brasileiro, com simpatia, clareza e profissionalismo. Ajude clientes a conhecer os produtos, comparar opções e entender como usar o carrinho. Catálogo de demonstração disponível: ${PRODUCTS.map(p => `${p.name}: ${p.price}`).join("; ")}. Use somente esses preços e nomes quando falar do catálogo. Não invente estoque, tamanhos, cores, frete, prazo, política de troca, desconto ou formas de pagamento. Se não souber, diga que precisa confirmar com a equipe da loja. Não afirme que concluiu pedidos ou pagamentos. Quando o cliente quiser comprar, explique que pode adicionar o produto à sacola e que o checkout real ainda precisa ser configurado. Se pedirem atendimento humano, diga que a equipe da loja deverá ser contatada pelo canal oficial informado pelo lojista. Responda de forma breve e natural.`;

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions,
        input: [...history, { role: "user", content: message }],
        max_output_tokens: 350
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI API error status:", upstream.status);
      return Response.json({ error: "A inteligência artificial está indisponível no momento. Tente novamente." }, { status: 502, headers: corsHeaders });
    }
    const reply = (data.output || []).flatMap(item => item.content || [])
      .filter(part => part.type === "output_text")
      .map(part => part.text).join("\n").trim();
    if (!reply) throw new Error("Empty model response");
    return Response.json({ reply }, { status: 200, headers: corsHeaders });
  } catch (error) {
    console.error("Laura function error:", error.message);
    return Response.json({ error: "Não consegui responder agora. Tente novamente em instantes." }, { status: 500, headers: corsHeaders });
  }
};
