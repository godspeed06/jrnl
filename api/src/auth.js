import { randomUUID } from "node:crypto";

import { OAuth2Client } from "google-auth-library";

export const SESSION_COOKIE = "tj_session";
const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: false,
  path: "/",
  maxAge: SESSION_MAX_AGE_MS,
};

export function googleClientId() {
  return process.env.GOOGLE_CLIENT_ID || null;
}

/**
 * Verifies a Google Identity Services credential (an ID token) and returns
 * its payload. Throws when the token is invalid or the audience differs from
 * our client ID.
 */
export async function verifyGoogleCredential(credential) {
  const clientId = googleClientId();
  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID is not configured");
  }

  const client = new OAuth2Client(clientId);
  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: clientId,
  });
  const payload = payloadOrNull(ticket.getPayload());
  if (!payload.sub) {
    throw new Error("Google token has no subject");
  }
  return payload;
}

function payloadOrNull(payload) {
  if (!payload || !payload.sub) {
    throw new Error("Google token payload is incomplete");
  }
  return payload;
}

export function createSession(db, userId) {
  const id = randomUUID();
  db.prepare("INSERT INTO sessions (id, user_id) VALUES (?, ?)").run(id, userId);
  return id;
}

export function destroySession(db, sessionId) {
  if (!sessionId) {
    return;
  }
  db.prepare("DELETE FROM sessions WHERE id = ?").run(sessionId);
}

export function sessionUser(db, sessionId) {
  if (!sessionId) {
    return null;
  }
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.picture
         FROM sessions s
         JOIN users u ON u.id = s.user_id
        WHERE s.id = ?`,
    )
    .get(sessionId);
  return row ?? null;
}
