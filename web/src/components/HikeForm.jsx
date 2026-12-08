import { useState } from "react";

import GoogleSignIn from "./GoogleSignIn.jsx";

function today() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export default function HikeForm({ user, clientId, onSignIn, onSubmit }) {
  const [trail, setTrail] = useState("");
  const [date, setDate] = useState(today);
  const [distance, setDistance] = useState("");
  const [elevation, setElevation] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="card panel">
        <h2>Log a hike</h2>
        <p className="panel-text">
          Sign in with Google to add your hike to the shared log.
        </p>
        <GoogleSignIn clientId={clientId} onCredential={onSignIn} />
        <ul className="panel-list">
          <li>Trail, date, distance and climbing</li>
          <li>Everyone sees every hike</li>
          <li>You can remove your own entries</li>
        </ul>
      </div>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit({
        trail,
        hike_date: date,
        distance_km: distance,
        elevation_m: elevation,
        duration_min: duration,
        notes,
      });
      setTrail("");
      setDistance("");
      setElevation("");
      setDuration("");
      setNotes("");
      setDate(today());
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card panel" onSubmit={handleSubmit}>
      <h2>Log a hike</h2>

      <label className="field">
        <span>Trail</span>
        <input
          type="text"
          value={trail}
          onChange={(event) => setTrail(event.target.value)}
          placeholder="Mount Tamalpais loop"
          maxLength={120}
          required
        />
      </label>

      <label className="field">
        <span>Date</span>
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span>Distance (km)</span>
          <input
            type="number"
            min="0"
            step="0.1"
            inputMode="decimal"
            value={distance}
            onChange={(event) => setDistance(event.target.value)}
            placeholder="12.4"
          />
        </label>
        <label className="field">
          <span>Elevation (m)</span>
          <input
            type="number"
            min="0"
            step="10"
            inputMode="numeric"
            value={elevation}
            onChange={(event) => setElevation(event.target.value)}
            placeholder="640"
          />
        </label>
      </div>

      <label className="field">
        <span>Time on trail (minutes)</span>
        <input
          type="number"
          min="0"
          step="5"
          inputMode="numeric"
          value={duration}
          onChange={(event) => setDuration(event.target.value)}
          placeholder="240"
        />
      </label>

      <label className="field">
        <span>Notes</span>
        <textarea
          rows={3}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Fog lifted at the summit, saw two deer on the way down."
          maxLength={2000}
        />
      </label>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="primary-button" disabled={saving}>
        {saving ? "Saving…" : "Add to the log"}
      </button>
    </form>
  );
}
