import HikeFeed from "../components/HikeFeed.jsx";
import HikeForm from "../components/HikeForm.jsx";
import StatsBar from "../components/StatsBar.jsx";

export default function HikesPage({
  user,
  hikes,
  stats,
  ready,
  clientId,
  onSignIn,
  onAddHike,
  onDeleteHike,
}) {
  return (
    <div className="hikes-page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">The log</p>
          <h1>My hikes</h1>
          <p className="lede">
            Every walk, newest first. Anyone can read the log — you only need to
            sign in with Google to add one.
          </p>
        </div>
        <StatsBar stats={stats} />
      </section>

      <section className="fieldbook">
        <HikeFeed hikes={hikes} user={user} ready={ready} onDelete={onDeleteHike} />
      </section>

      <section id="log-a-hike" className="post-hike">
        <HikeForm
          user={user}
          clientId={clientId}
          onSignIn={onSignIn}
          onSubmit={onAddHike}
        />
      </section>
    </div>
  );
}
