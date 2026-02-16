require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { createDb } = require("./db");
const app = express();
const jwt = require("jsonwebtoken");
const { authRequired } = require("./auth");


// ---- Config
const PORT = process.env.PORT || 4000;
const DB_PATH = process.env.DB_PATH || "./db/app.db";
const FRONT_URL = process.env.FRONT_URL || "http://localhost:5173";

// ---- Sécurité : ne pas dévoiler "Express"
app.disable("x-powered-by");

// ---- Sécurité : headers HTTP
app.use(helmet());

// ---- Sécurité : limiter les requêtes (anti spam / brute force)
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requêtes par minute par IP
  standardHeaders: true, // ajoute RateLimit-* dans les headers
  legacyHeaders: false,
});
app.use(limiter);

// ---- Sécurité : CORS (autoriser uniquement pour le front)
app.use(
  cors({
    origin: FRONT_URL,
    methods: ["GET", "POST"],
  })
);

// ---- Sécurité : limiter la taille du JSON reçu
app.use(express.json({ limit: "10kb" }));

app.post("/auth/login", (req, res) => {
  const password = String(req.body?.password || "");

  if (!process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
    return res.status(500).json({ error: "Config auth manquante (.env)." });
  }

  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Mot de passe incorrect." });
  }

  // Token valable 1 heure
  const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "1h" });

  res.json({ token });
});

// ---- DB
const db = createDb(DB_PATH);

// ---- Routes
app.get("/health", (req, res) => {
  res.json({ ok: true, status: "UP" });
});

// GET /api/items : lire la liste depuis SQLite
app.get("/api/items", (req, res) => {
  db.all(
    "SELECT id, name, created_at FROM items ORDER BY id DESC",
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: "Erreur DB", details: err.message });
      }
      res.json(rows);
    }
  );
});

// POST /api/items : créer un item dans SQLite
app.post("/api/items", authRequired, (req, res) => {
  // ... code actuel de création ...
  try {
    const name = String(req.body?.name || "").trim();

    // Validation simple (sécurité minimale)
    if (!name) {
      return res.status(400).json({ error: "Le champ 'name' est obligatoire." });
    }
    if (name.length < 2) {
      return res.status(400).json({ error: "Le nom est trop court (min 2 caractères)." });
    }
    if (name.length > 100) {
      return res.status(400).json({ error: "Le nom est trop long (max 100 caractères)." });
    }

    // Optionnel : limiter les caractères autorisés (évite des contenus bizarres)
    // Autorise lettres, chiffres, espaces, tirets, underscores
    if (!/^[a-zA-Z0-9 _-]+$/.test(name)) {
      return res.status(400).json({ error: "Caractères non autorisés dans le nom." });
    }

    const stmt = db.prepare("INSERT INTO items (name) VALUES (?)");
    const result = stmt.run(name);

    const created = db
      .prepare("SELECT id, name, created_at FROM items WHERE id = ?")
      .get(result.lastInsertRowid);

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur", details: err.message });
  }
});

// ---- Start
app.listen(PORT, () => {
  console.log(`✅ API démarrée : http://localhost:${PORT}`);
  console.log(`✅ Health check : http://localhost:${PORT}/health`);
  console.log(`✅ Items : http://localhost:${PORT}/api/items`);
  console.log(`✅ CORS autorisé pour : ${FRONT_URL}`);
});

