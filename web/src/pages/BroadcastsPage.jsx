import { useEffect, useState } from "react";

import { api } from "../api.js";
import { Avatar } from "../components/Header.jsx";
import GoogleSignIn from "../components/GoogleSignIn.jsx";

function formatWhen(value) {
  if (!value) return "";
  const date = new Date(`${value.replace(" ", "T")}Z`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function BroadcastsPage({ user, clientId, onSignIn }) {
  const [broadcasts, setBroadcasts] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .broadcasts()
      .then((data) => {
        if (!cancelled) setBroadcasts(data.broadcasts ?? []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = await api.addBroadcast({ title, body });
      setBroadcasts(data.broadcasts ?? []);
      setTitle("");
      setBody("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError("");
    try {
      const data = await api.deleteBroadcast(id);
      setBroadcasts(data.broadcasts ?? []);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="broadcasts-page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Broadcasts</p>
          <h1>Notes from the trail</h1>
          <p className="lede">
            Short dispatches between the long walks — weather turning, a track
            closed, a day worth mentioning.
          </p>
        </div>
      </section>

      {error ? (
        <p className="notice" role="alert">
          {error}
        </p>
      ) : null}

      {!ready ? <p className="empty">Loading broadcasts…</p> : null}

      {ready && broadcasts.length === 0 ? (
        <div className="empty-state">
          <p>No broadcasts yet.</p>
        </div>
      ) : null}

      <ul className="broadcast-list">
        {broadcasts.map((item) => (
          <li className="broadcast-card" key={item.id}>
            <div className="broadcast-meta">
              <Avatar
                user={{ name: item.author_name, picture: item.author_picture }}
                size={28}
              />
              <span>{item.author_name}</span>
              <span aria-hidden="true">·</span>
              <span>{formatWhen(item.created_at)}</span>
              {user && item.user_id === user.id ? (
                <button
                  type="button"
                  className="delete-button"
                  onClick={() => handleDelete(item.id)}
                  aria-label={`Remove broadcast ${item.title}`}
                  title="Remove this broadcast"
                >
                  ×
                </button>
              ) : null}
            </div>
            <h2 className="broadcast-title">{item.title}</h2>
            <p className="broadcast-body">{item.body}</p>
          </li>
        ))}
      </ul>

      <section className="post-hike">
        {user ? (
          <form className="card panel" onSubmit={handleSubmit}>
            <h2>New broadcast</h2>
            <label className="field">
              <span>Title</span>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ridge closed after the storm"
                maxLength={160}
                required
              />
            </label>
            <label className="field">
              <span>Broadcast</span>
              <textarea
                rows={4}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Track shut above the saddle, walking the valley line instead."
                maxLength={4000}
                required
              />
            </label>
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? "Posting…" : "Post broadcast"}
            </button>
          </form>
        ) : (
          <div className="card panel">
            <h2>Post a broadcast</h2>
            <p className="panel-text">Sign in with Google to post a broadcast.</p>
            <GoogleSignIn clientId={clientId} onCredential={onSignIn} />
          </div>
        )}
      </section>
    </div>
  );
}
