import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStore, StoreError } from "./store.js";
import { profiles } from "./seed.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

const store = createStore({
  file: path.join(__dirname, "data", "db.json"),
  profiles,
});

const router = express.Router();

// GET /feed -> profiles the user has not swiped on yet
router.get("/feed", (_req, res) => {
  res.json({ profiles: store.getFeed() });
});

// POST /swipe  { profileId, action: "like" | "pass" } -> { matched, match? }
router.post("/swipe", (req, res) => {
  const { profileId, action } = req.body || {};
  if (typeof profileId !== "string") {
    throw new StoreError(400, "profileId is required");
  }
  res.json(store.swipe(profileId, action));
});

// GET /matches -> mutual matches only
router.get("/matches", (_req, res) => {
  res.json({ matches: store.getMatches() });
});

// POST /reset -> demo helper so you can run the demo again
router.post("/reset", (_req, res) => {
  store.reset();
  res.json({ ok: true });
});

const app = express();
app.use(express.json());
app.use("/api", router); // used by the React app (via the Vite proxy)
app.use("/", router); // also reachable as plain /feed, /swipe, /matches

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof StoreError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof SyntaxError) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Coy Discover API running on http://localhost:${PORT}`);
});
