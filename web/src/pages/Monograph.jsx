import { Fragment } from "react";

import StatsBar from "../components/StatsBar.jsx";
import { itinerary } from "../content/itinerary.js";
import { Link } from "../router.jsx";

export default function Monograph({ stats }) {
  return (
    <article className="monograph">
      <header className="mono-head">
        <p className="eyebrow">{itinerary.eyebrow}</p>
        <h1>{itinerary.title}</h1>
        <p className="standfirst">{itinerary.standfirst}</p>
        <div className="mono-actions">
          <Link className="primary-button" to="/hikes">
            Read my hikes
          </Link>
          <Link className="ghost-button" to="/broadcasts">
            Broadcasts
          </Link>
        </div>
      </header>

      <div className="mono-prose">
        {itinerary.sections.map((section, index) => (
          <Fragment key={section.heading}>
            <section className="mono-section">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </section>
            {index === 1 && itinerary.quote ? (
              <blockquote className="pull-quote">{itinerary.quote}</blockquote>
            ) : null}
          </Fragment>
        ))}
      </div>

      <aside className="mono-side">
        <StatsBar stats={stats} />
      </aside>
    </article>
  );
}
