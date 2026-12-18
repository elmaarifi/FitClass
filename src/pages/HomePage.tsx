import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <section className="home-page" aria-labelledby="home-title">
      <div className="home-hero">
        <div className="home-copy">
          <p className="eyebrow">YOUR SPACE TO MOVE</p>
          <h1 id="home-title">Stronger, together.</h1>
          <p className="home-description">
            FitClass brings women and trainers together to make movement feel supportive,
            steady, and part of everyday life.
          </p>
          <div className="home-actions">
            <Link className="action-link action-link-primary" to="/workouts">Explore workouts</Link>
            <Link className="action-link action-link-secondary" to="/profile">View profile</Link>
          </div>
        </div>

        <aside className="home-note" aria-label="FitClass community message">
          <span className="home-note-flower" aria-hidden="true">✳</span>
          <p className="home-note-label">MOVE AT YOUR OWN PACE</p>
          <p className="home-note-copy">Small steps count. Your community is here for every one.</p>
        </aside>
      </div>

      <div className="home-page-links" aria-label="Explore FitClass">
        <Link className="home-page-link" to="/workouts">
          <span className="home-page-link-label">01 · WORKOUTS</span>
          <span className="home-page-link-title">Find your next session</span>
          <span className="home-page-link-arrow" aria-hidden="true">↗</span>
        </Link>
        <Link className="home-page-link" to="/profile">
          <span className="home-page-link-label">02 · PROFILE</span>
          <span className="home-page-link-title">See your member profile</span>
          <span className="home-page-link-arrow" aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
