import { useCallback, useEffect, useState } from "react";

import { api } from "./api.js";
import Header from "./components/Header.jsx";
import HikeFeed from "./components/HikeFeed.jsx";
import HikeForm from "./components/HikeForm.jsx";
import StatsBar from "./components/StatsBar.jsx";

const EMPTY_STATS = { hikes: 0, distance_km: 0, elevation_m: 0, hikers: 0 };

export default function App() {
  const [config, setConfig] = useState({ googleClientId: null });
  const [user, setUser] = useState(null);
  const [hikes, setHikes] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([api.config(), api.me(), api.hikes()])
      .then(([configData, meData, hikesData]) => {
        if (cancelled) return;
        setConfig(configData);
        setUser(meData.user ?? null);
        setHikes(hikesData.hikes ?? []);
        setStats(hikesData.stats ?? EMPTY_STATS);
      })
      .catch((error) => {
        if (!cancelled) setNotice(error.message);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (credential) => {
    setNotice("");
    try {
      const data = await api.signIn(credential);
      setUser(data.user);
    } catch (error) {
      setNotice(error.message);
    }
  }, []);

  const signOut = useCallback(async () => {
    setNotice("");
    try {
      await api.signOut();
      setUser(null);
    } catch (error) {
      setNotice(error.message);
    }
  }, []);

  const addHike = useCallback(async (hike) => {
    const data = await api.addHike(hike);
    setHikes(data.hikes ?? []);
    setStats(data.stats ?? EMPTY_STATS);
  }, []);

  const deleteHike = useCallback(async (id) => {
    setNotice("");
    try {
      const data = await api.deleteHike(id);
      setHikes(data.hikes ?? []);
      setStats(data.stats ?? EMPTY_STATS);
    } catch (error) {
      setNotice(error.message);
    }
  }, []);

  return (
    <div className="app">
      <Header user={user} onSignOut={signOut} />

      <main className="page">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Trail Journal</p>
            <h1>The Field Book</h1>
            <p className="lede">
              Every hike anyone has logged. Read the whole book without signing
              in — you only need to sign in with Google to add your own hike.
            </p>
          </div>
          <StatsBar stats={stats} />
        </section>

        {notice ? (
          <p className="notice" role="alert">
            {notice}
          </p>
        ) : null}

        <section className="fieldbook">
          <HikeFeed
            hikes={hikes}
            user={user}
            ready={ready}
            onDelete={deleteHike}
          />
        </section>

        <section id="log-a-hike" className="post-hike">
          <HikeForm
            user={user}
            clientId={config.googleClientId}
            onSignIn={signIn}
            onSubmit={addHike}
          />
        </section>
      </main>

      <footer className="site-footer">
        <span>Trail Journal</span>
        <span>A shared record of every hike.</span>
      </footer>
    </div>
  );
}
