require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const GROQ_API_KEY = (process.env.GROQ_API_KEY || "").trim().replace(/^["']|["']$/g, "");
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

//validacao
if (!GROQ_API_KEY) {
  console.warn("⚠️  GROQ_API_KEY não encontrada. Configure o arquivo .env (veja .env.example).");
} else if (!GROQ_API_KEY.startsWith("gsk_")) {
  console.warn("⚠️  GROQ_API_KEY não parece válida (chaves Groq começam com 'gsk_'). Confira o .env.");
}

app.use(express.json());
app.use((req, res, next) => { console.log(req.method, req.url); next(); });
app.use(express.static(path.join(__dirname, "public")));

// Rota explícita para garantir que a raiz sempre sirva o front-end
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Proxy: o front-end nunca vê a chave da API
app.post("/api/groq", async (req, res) => {
  if (!GROQ_API_KEY) {
    return res.status(500).json({ error: "GROQ_API_KEY não configurada no servidor (.env)." });
  }
  const { systemPrompt, userPrompt, temperature } = req.body;
  //validacao 
  if (!systemPrompt || !userPrompt) {
    return res.status(400).json({ error: "systemPrompt e userPrompt são obrigatórios." });
  }

  //requisicao
  try {
    const groqRes = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: typeof temperature === "number" ? temperature : 0.7,
        response_format: { type: "json_object" }
      })
    });

    const data = await groqRes.json();
    //validacao
    if (!groqRes.ok || data.error) {
      return res.status(groqRes.status || 500).json({ error: data.error?.message || "Erro na API Groq." });
    }
    if (!data.choices || !data.choices[0]) {
      return res.status(502).json({ error: "Resposta inesperada da API Groq." });
    }
    // conversao da resposta da IA
    const parsed = JSON.parse(data.choices[0].message.content);
    res.json(parsed);

  } catch (err) {
    res.status(500).json({ error: err.message || "Falha ao contatar a API Groq." });
  }
});
//caso nenhuma rota responda 
app.use((req, res) => {
  res.status(404).send(`Rota não encontrada: ${req.method} ${req.url}. Acesse http://localhost:${PORT}/ (raiz).`);
});

//incializa servidor
app.listen(PORT, () => {
  console.log(`RH Connect rodando em http://localhost:${PORT}`);
});
