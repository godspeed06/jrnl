import cookieParser from "cookie-parser";
import express from "express";

import {
  SESSION_COOKIE,
  createSession,
  destroySession,
  googleClientId,
  sessionCookieOptions,
  sessionUser,
  verifyGoogleCredential,
} from "./auth.js";
import { openDatabase } from "./db.js";
import {
  broadcastOwner,
  hikeOwner,
  insertBroadcast,
  insertHike,
  listBroadcasts,
  listHikes,
  removeBroadcast,
  removeHike,
  summarize,
  upsertUser,
} from "./store.js";

const PORT = Number(process.env.PORT || 8000);
const DB_PATH = process.env.DB_PATH || "/data/trail-journal.db";

const db = openDatabase(DB_PATH);
const app = express();

app.use(express.json({ limit: "64kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/config", (_req, res) => {
  res.json({ googleClientId: googleClientId() });
});

app.get("/api/auth/me", (req, res) => {
  res.json({ user: sessionUser(db, req.cookies?.[SESSION_COOKIE]) });
});

app.post("/api/auth/google", async (req, res) => {
  const credential = req.body?.credential;
  if (typeof credential !== "string" || !credential) {
    res.status(400).json({ error: "Missing Google credential." });
    return;
  }
  if (!googleClientId()) {
    res.status(503).json({ error: "Google sign-in is not configured yet." });
    return;
  }

  let payload;
  try {
    payload = await verifyGoogleCredential(credential);
  } catch {
    res.status(401).json({ error: "Google sign-in failed. Please try again." });
    return;
  }

  const user = upsertUser(db, {
    googleSub: payload.sub,
    email: payload.email,
    name: payload.name || payload.email || "Hiker",
    picture: payload.picture,
  });
  const sessionId = createSession(db, user.id);
  res.cookie(SESSION_COOKIE, sessionId, sessionCookieOptions);
  res.json({ user });
});

app.post("/api/auth/logout", (req, res) => {
  destroySession(db, req.cookies?.[SESSION_COOKIE]);
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.json({ ok: true });
});

app.get("/api/hikes", (_req, res) => {
  const hikes = listHikes(db);
  res.json({ hikes, stats: summarize(hikes) });
});

app.post("/api/hikes", (req, res) => {
  const user = sessionUser(db, req.cookies?.[SESSION_COOKIE]);
  if (!user) {
    res.status(401).json({ error: "Sign in with Google to log a hike." });
    return;
  }

  const parsed = parseHike(req.body);
  if (parsed.error) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const id = insertHike(db, user.id, parsed.hike);
  const hikes = listHikes(db);
  res.status(201).json({ id, hikes, stats: summarize(hikes) });
});

app.delete("/api/hikes/:id", (req, res) => {
  const user = sessionUser(db, req.cookies?.[SESSION_COOKIE]);
  if (!user) {
    res.status(401).json({ error: "Sign in with Google to change hikes." });
    return;
  }

  const hikeId = Number(req.params.id);
  if (!Number.isInteger(hikeId)) {
    res.status(400).json({ error: "Unknown hike." });
    return;
  }
  if (hikeOwner(db, hikeId) !== user.id) {
    res.status(404).json({ error: "Hike not found." });
    return;
  }

  removeHike(db, hikeId);
  const hikes = listHikes(db);
  res.json({ hikes, stats: summarize(hikes) });
});

app.get("/api/broadcasts", (_req, res) => {
  res.json({ broadcasts: listBroadcasts(db) });
});

app.post("/api/broadcasts", (req, res) => {
  const user = sessionUser(db, req.cookies?.[SESSION_COOKIE]);
  if (!user) {
    res.status(401).json({ error: "Sign in to post a broadcast." });
    return;
  }

  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  if (!title) {
    res.status(400).json({ error: "Give the broadcast a title." });
    return;
  }
  if (title.length > 160) {
    res.status(400).json({ error: "Title is too long (160 characters max)." });
    return;
  }
  if (!body) {
    res.status(400).json({ error: "Write something to broadcast." });
    return;
  }
  if (body.length > 4000) {
    res.status(400).json({ error: "Broadcast is too long (4000 characters max)." });
    return;
  }

  const id = insertBroadcast(db, user.id, { title, body });
  res.status(201).json({ id, broadcasts: listBroadcasts(db) });
});

app.delete("/api/broadcasts/:id", (req, res) => {
  const user = sessionUser(db, req.cookies?.[SESSION_COOKIE]);
  if (!user) {
    res.status(401).json({ error: "Sign in with Google to change broadcasts." });
    return;
  }

  const broadcastId = Number(req.params.id);
  if (!Number.isInteger(broadcastId)) {
    res.status(400).json({ error: "Unknown broadcast." });
    return;
  }
  if (broadcastOwner(db, broadcastId) !== user.id) {
    res.status(404).json({ error: "Broadcast not found." });
    return;
  }

  removeBroadcast(db, broadcastId);
  res.json({ broadcasts: listBroadcasts(db) });
});

function parseHike(body) {
  const trail = typeof body?.trail === "string" ? body.trail.trim() : "";
  if (!trail) {
    return { error: "Add the trail you hiked." };
  }
  if (trail.length > 120) {
    return { error: "Trail name is too long (120 characters max)." };
  }

  const hikeDate = typeof body?.hike_date === "string" ? body.hike_date.trim() : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hikeDate)) {
    return { error: "Pick the date you hiked." };
  }

  const distance = optionalNumber(body?.distance_km, 0, 1000);
  const elevation = optionalNumber(body?.elevation_m, 0, 100000);
  const duration = optionalNumber(body?.duration_min, 0, 100000);
  if (distance === undefined || elevation === undefined || duration === undefined) {
    return { error: "Distance, elevation and time must be positive numbers." };
  }

  const notes = typeof body?.notes === "string" ? body.notes.trim() : "";
  if (notes.length > 2000) {
    return { error: "Notes are too long (2000 characters max)." };
  }

  return {
    hike: {
      trail,
      hike_date: hikeDate,
      distance_km: distance,
      elevation_m: elevation,
      duration_min: duration === null ? null : Math.round(duration),
      notes: notes || null,
    },
  };
}

function optionalNumber(value, min, max) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    return undefined;
  }
  return Math.round(number * 100) / 100;
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Trail Journal API listening on http://0.0.0.0:${PORT}`);
});
