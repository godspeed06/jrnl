import { useCallback, useEffect, useState } from "react";

import { api } from "./api.js";
import Header from "./components/Header.jsx";
import BroadcastsPage from "./pages/BroadcastsPage.jsx";
import HikesPage from "./pages/HikesPage.jsx";
import Monograph from "./pages/Monograph.jsx";
import { usePath } from "./router.jsx";

const EMPTY_STATS = { hikes: 0, distance_km: 0, elevation_m: 0, hikers: 0 };

export default function App() {
  const path = usePath();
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

  let page = <Monograph stats={stats} />;
  if (path === "/hikes") {
    page = (
      <HikesPage
        user={user}
        hikes={hikes}
        stats={stats}
        ready={ready}
        clientId={config.googleClientId}
        onSignIn={signIn}
        onAddHike={addHike}
        onDeleteHike={deleteHike}
      />
    );
  } else if (path === "/broadcasts") {
    page = (
      <BroadcastsPage
        user={user}
        clientId={config.googleClientId}
        onSignIn={signIn}
      />
    );
  }

  return (
    <div className="app">
      <Header user={user} path={path} onSignOut={signOut} />

      <main className="page">
        {notice ? (
          <p className="notice" role="alert">
            {notice}
          </p>
        ) : null}
        {page}
      </main>

      <footer className="site-footer">
        <span>Trail Journal</span>
        <span>A personal field book of every hike.</span>
      </footer>
    </div>
  );
}
