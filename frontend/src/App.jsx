import "./App.css";

function App() {
  return (
    <div className="landing">
      <header className="landing-header">
        <span className="brand">PATHABLE</span>
        <span className="status-badge">Frontend Foundation</span>
      </header>

      <main className="hero">
        <h1>Accessible Pedestrian Navigation &amp; Reporting</h1>
        <p className="hero-subtitle">
          Central React + Vite frontend shell for PATHABLE. Pedestrian and
          official dashboard modules will be integrated here.
        </p>

        <section className="module-grid" aria-label="Upcoming modules">
          <article className="module-card">
            <h2>Pedestrian Portal</h2>
            <p>
              Barrier reporting, complaint tracking, and accessible route
              guidance for pedestrians.
            </p>
            <span className="module-tag">Pending Integration</span>
          </article>

          <article className="module-card">
            <h2>Official Dashboard</h2>
            <p>
              Prioritized accessibility issue triage, status updates, and
              route impact overview.
            </p>
            <span className="module-tag">Pending Integration</span>
          </article>
        </section>
      </main>

      <footer className="landing-footer">
        PATHABLE &bull; Accessibility-Focused Pedestrian Application
      </footer>
    </div>
  );
}

export default App;
