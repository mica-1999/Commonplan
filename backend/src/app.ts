import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import apiRouter from "./routes/index.js";

const app = express();
app.use(express.json());

// ---------- API ----------
app.use("/api", apiRouter);

// ---------- Frontend (só em produção) ----------
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "../public");

app.use(express.static(publicDir));

// Qualquer outra rota devolve o index.html (para o React Router)
app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"), (err) => {
    if (err) {
      res.status(404).send("Frontend não compilado. Em desenvolvimento, abrir http://localhost:5173");
    }
  });
});

export default app;
