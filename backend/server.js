const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3002;

// ── Pasta de dados ─────────────────────────────────────────────────────────────
const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

// ── Helpers de arquivo ─────────────────────────────────────────────────────────
function readJSON(filePath, defaultValue = []) {
  try {
    if (!fs.existsSync(filePath)) return defaultValue;
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return defaultValue;
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function rankingsPath() {
  return path.join(DATA_DIR, "rankings.json");
}

function votesPath(rankingId) {
  return path.join(DATA_DIR, `votes_${rankingId}.json`);
}

// ── IP do visitante ────────────────────────────────────────────────────────────
function getIP(req) {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket?.remoteAddress ||
    "unknown"
  );
}

// ── Middlewares ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Rotas: Rankings ────────────────────────────────────────────────────────────

// GET /api/rankings — lista todos
app.get("/api/rankings", (req, res) => {
  const rankings = readJSON(rankingsPath());
  res.json(rankings);
});

// GET /api/rankings/:id — busca um
app.get("/api/rankings/:id", (req, res) => {
  const rankings = readJSON(rankingsPath());
  const ranking = rankings.find((r) => r.id === req.params.id);
  if (!ranking) return res.status(404).json({ error: "Ranking não encontrado" });
  res.json(ranking);
});

// POST /api/rankings — cria novo
app.post("/api/rankings", (req, res) => {
  const { id, title, category, items, createdAt } = req.body;

  if (!id || !title || !Array.isArray(items) || items.length < 2) {
    return res.status(400).json({ error: "Dados inválidos" });
  }

  const rankings = readJSON(rankingsPath());

  if (rankings.find((r) => r.id === id)) {
    return res.status(409).json({ error: "Ranking já existe" });
  }

  const ranking = { id, title, category, items, createdAt };
  rankings.unshift(ranking);
  writeJSON(rankingsPath(), rankings);

  res.status(201).json(ranking);
});

// ── Rotas: Votos ───────────────────────────────────────────────────────────────

// GET /api/votes/:id — busca votos de um ranking (com contagem e resultado agregado)
app.get("/api/votes/:id", (req, res) => {
  const data = readJSON(votesPath(req.params.id), { votes: [], votedIPs: [] });
  res.json({
    count: data.votes.length,
    votes: data.votes,
  });
});

// GET /api/votes/:id/check — verifica se o IP já votou
app.get("/api/votes/:id/check", (req, res) => {
  const ip = getIP(req);
  const data = readJSON(votesPath(req.params.id), { votes: [], votedIPs: [] });
  const hasVoted = data.votedIPs.includes(ip);
  res.json({ hasVoted });
});

// POST /api/votes/:id — registra um voto
app.post("/api/votes/:id", (req, res) => {
  const { orderedItemIds, submittedAt } = req.body;
  const ip = getIP(req);

  if (!Array.isArray(orderedItemIds) || orderedItemIds.length === 0) {
    return res.status(400).json({ error: "Dados de voto inválidos" });
  }

  const data = readJSON(votesPath(req.params.id), { votes: [], votedIPs: [] });

  if (data.votedIPs.includes(ip)) {
    return res.status(409).json({ error: "Você já votou neste ranking" });
  }

  const vote = {
    rankingId: req.params.id,
    orderedItemIds,
    submittedAt: submittedAt || new Date().toISOString(),
    ip, // guardado só internamente
  };

  data.votes.push(vote);
  data.votedIPs.push(ip);
  writeJSON(votesPath(req.params.id), data);

  res.status(201).json({ ok: true, voteCount: data.votes.length });
});

// ── Inicia servidor ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ RANKD API rodando em http://localhost:${PORT}`);
  console.log(`📁 Dados salvos em: ${DATA_DIR}`);
});
