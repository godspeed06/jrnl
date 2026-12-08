/**
 * Data access for hikers and hikes. Kept in one place so the routes stay thin.
 */

export function upsertUser(db, { googleSub, email, name, picture }) {
  db.prepare(
    `INSERT INTO users (google_sub, email, name, picture)
          VALUES (?, ?, ?, ?)
     ON CONFLICT(google_sub) DO UPDATE SET
          email = excluded.email,
          name = excluded.name,
          picture = excluded.picture`,
  ).run(googleSub, email ?? null, name, picture ?? null);

  return db
    .prepare("SELECT id, name, email, picture FROM users WHERE google_sub = ?")
    .get(googleSub);
}

export function listHikes(db) {
  return db
    .prepare(
      `SELECT h.id, h.trail, h.hike_date, h.distance_km, h.elevation_m,
              h.duration_min, h.notes, h.created_at, h.user_id,
              u.name AS hiker_name, u.picture AS hiker_picture
         FROM hikes h
         JOIN users u ON u.id = h.user_id
        ORDER BY h.hike_date DESC, h.id DESC`,
    )
    .all();
}

export function insertHike(db, userId, hike) {
  const result = db
    .prepare(
      `INSERT INTO hikes (user_id, trail, hike_date, distance_km, elevation_m, duration_min, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      userId,
      hike.trail,
      hike.hike_date,
      hike.distance_km,
      hike.elevation_m,
      hike.duration_min,
      hike.notes,
    );
  return Number(result.lastInsertRowid);
}

export function hikeOwner(db, hikeId) {
  const row = db.prepare("SELECT user_id FROM hikes WHERE id = ?").get(hikeId);
  return row ? row.user_id : null;
}

export function removeHike(db, hikeId) {
  db.prepare("DELETE FROM hikes WHERE id = ?").run(hikeId);
}

export function listBroadcasts(db) {
  return db
    .prepare(
      `SELECT b.id, b.title, b.body, b.created_at, b.user_id,
              u.name AS author_name, u.picture AS author_picture
         FROM broadcasts b
         JOIN users u ON u.id = b.user_id
        ORDER BY b.id DESC`,
    )
    .all();
}

export function insertBroadcast(db, userId, { title, body }) {
  const result = db
    .prepare("INSERT INTO broadcasts (user_id, title, body) VALUES (?, ?, ?)")
    .run(userId, title, body);
  return Number(result.lastInsertRowid);
}

export function broadcastOwner(db, broadcastId) {
  const row = db
    .prepare("SELECT user_id FROM broadcasts WHERE id = ?")
    .get(broadcastId);
  return row ? row.user_id : null;
}

export function removeBroadcast(db, broadcastId) {
  db.prepare("DELETE FROM broadcasts WHERE id = ?").run(broadcastId);
}

export function summarize(hikes) {
  let distance = 0;
  let elevation = 0;
  const hikers = new Set();

  for (const hike of hikes) {
    distance += hike.distance_km ?? 0;
    elevation += hike.elevation_m ?? 0;
    hikers.add(hike.user_id);
  }

  return {
    hikes: hikes.length,
    distance_km: Math.round(distance * 10) / 10,
    elevation_m: Math.round(elevation),
    hikers: hikers.size,
  };
}
