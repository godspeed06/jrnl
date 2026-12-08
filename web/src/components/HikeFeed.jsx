import { useState } from "react";

import { Avatar } from "./Header.jsx";

function formatDate(iso) {
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDuration(minutes) {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}m`;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function formatKm(value) {
  return Number(value).toLocaleString("en-US", { maximumFractionDigits: 1 });
}

export default function HikeFeed({ hikes, user, ready, onDelete }) {
  const [scope, setScope] = useState("all");

  const mine = user ? hikes.filter((hike) => hike.user_id === user.id) : [];
  const visible = scope === "mine" ? mine : hikes;

  return (
    <div className="feed">
      <div className="feed-head">
        <h2>Hikes</h2>
        {user ? (
          <div className="tabs" role="tablist" aria-label="Hike filter">
            <button
              type="button"
              role="tab"
              aria-selected={scope === "all"}
              className={scope === "all" ? "tab is-active" : "tab"}
              onClick={() => setScope("all")}
            >
              Everyone
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === "mine"}
              className={scope === "mine" ? "tab is-active" : "tab"}
              onClick={() => setScope("mine")}
            >
              Mine ({mine.length})
            </button>
          </div>
        ) : (
          <a className="feed-action" href="#log-a-hike">
            Log a hike →
          </a>
        )}
      </div>

      {!ready ? <p className="empty">Loading the log…</p> : null}

      {ready && visible.length === 0 ? (
        <div className="empty-state">
          <svg viewBox="0 0 64 64" aria-hidden="true" className="empty-mark">
            <path
              d="M6 50l17-26 11 16 8-10 16 20z"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          <p>
            {scope === "mine"
              ? "You haven't logged a hike yet."
              : "No hikes logged yet — add the first one."}
          </p>
        </div>
      ) : null}

      <ul className="hike-list">
        {visible.map((hike) => {
          const isMine = user && hike.user_id === user.id;
          return (
            <li className="hike-card" key={hike.id}>
              <div className="hike-top">
                <Avatar user={{ name: hike.hiker_name, picture: hike.hiker_picture }} size={36} />
                <div className="hike-who">
                  <span className="hike-name">{hike.hiker_name}</span>
                  <span className="hike-date">{formatDate(hike.hike_date)}</span>
                </div>
                {isMine ? (
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => onDelete(hike.id)}
                    aria-label={`Remove hike ${hike.trail}`}
                    title="Remove this hike"
                  >
                    ×
                  </button>
                ) : null}
              </div>

              <h3 className="hike-trail">{hike.trail}</h3>

              <div className="chips">
                {hike.distance_km != null ? (
                  <span className="chip">{formatKm(hike.distance_km)} km</span>
                ) : null}
                {hike.elevation_m ? (
                  <span className="chip">
                    ↑ {Number(hike.elevation_m).toLocaleString("en-US")} m
                  </span>
                ) : null}
                {formatDuration(hike.duration_min) ? (
                  <span className="chip">{formatDuration(hike.duration_min)}</span>
                ) : null}
              </div>

              {hike.notes ? <p className="hike-notes">{hike.notes}</p> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
