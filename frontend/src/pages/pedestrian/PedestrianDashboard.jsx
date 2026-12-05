import React from 'react';
import PedestrianHeader from '../../components/pedestrian/PedestrianHeader';
import {
  INITIAL_COMPLAINTS,
  MOCK_ROUTES,
  PEDESTRIAN_NOTICES,
  PORTAL_PAGES,
} from '../../data/pedestrianMockData';
import '../../styles/pedestrian.css';

/**
 * PedestrianDashboard Page
 * Main hub providing summary metrics, accessibility notices, and navigation
 * to Continuous Accessibility, Report Concern, and Track Complaint.
 */
export default function PedestrianDashboard({
  user,
  complaints = INITIAL_COMPLAINTS,
  onNavigate,
  onLogout,
  hideHeader = false,
}) {
  const hasNavigation = typeof onNavigate === 'function';
  const openCount = complaints.filter((c) => c.status !== 'Resolved').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  const goTo = (pageId) => {
    if (hasNavigation) {
      onNavigate(pageId);
    }
  };

  return (
    <div className="pedestrian-portal">
      {!hideHeader && (
        <PedestrianHeader
          currentPage={PORTAL_PAGES.DASHBOARD}
          onNavigate={onNavigate}
          user={user}
          onLogout={onLogout}
        />
      )}

      <main id="pedestrian-main-content" className="ped-main" tabIndex={-1}>
        <section className="ped-hero" aria-labelledby="ped-dashboard-welcome">
          <h1 id="ped-dashboard-welcome">
            Welcome{user?.name ? `, ${user.name}` : ' to the Pedestrian Portal'}
          </h1>
          <p>
            Check step-free route continuity, report sidewalk or signal barriers, and track
            municipal resolution progress from one accessible workspace.
          </p>
        </section>

        <div className="ped-banner ped-banner--info" role="note">
          <strong>Mock Data Mode:</strong> Statistics, route assessments, and complaint records
          shown below use local sample data until connected to the central PATHABLE backend.
        </div>

        <section className="ped-stats-grid" aria-label="Portal summary metrics">
          <div className="ped-stat-card">
            <span className="ped-stat-value">{MOCK_ROUTES.length}</span>
            <span className="ped-stat-label">Sample Corridors Ready</span>
          </div>
          <div className="ped-stat-card">
            <span className="ped-stat-value">{complaints.length}</span>
            <span className="ped-stat-label">Tracked Reports (Session)</span>
          </div>
          <div className="ped-stat-card">
            <span className="ped-stat-value">{openCount}</span>
            <span className="ped-stat-label">Active Open Issues</span>
          </div>
          <div className="ped-stat-card">
            <span className="ped-stat-value">{resolvedCount}</span>
            <span className="ped-stat-label">Resolved Issues</span>
          </div>
        </section>

        <section className="ped-actions-grid" aria-label="Pedestrian portal features">
          <article className="ped-action-card">
            <div>
              <h2>Continuous Accessibility</h2>
              <p>
                Enter an origin and destination to inspect curb cuts, slope, surface condition, and
                barriers along the corridor.
              </p>
            </div>
            {hasNavigation && (
              <button
                type="button"
                className="ped-btn ped-btn--primary"
                onClick={() => goTo(PORTAL_PAGES.ACCESSIBILITY)}
              >
                Check Route Accessibility
              </button>
            )}
          </article>

          <article className="ped-action-card">
            <div>
              <h2>Report a Concern</h2>
              <p>
                Log missing curb ramps, blocked footpaths, broken tactile tiles, or faulty audible
                crossing signals.
              </p>
            </div>
            {hasNavigation && (
              <button
                type="button"
                className="ped-btn ped-btn--primary"
                onClick={() => goTo(PORTAL_PAGES.REPORT)}
              >
                Submit New Report
              </button>
            )}
          </article>

          <article className="ped-action-card">
            <div>
              <h2>Track Complaint</h2>
              <p>
                Look up your reference ID to view review milestones, field team assignment, and
                resolution updates.
              </p>
            </div>
            {hasNavigation && (
              <button
                type="button"
                className="ped-btn ped-btn--primary"
                onClick={() => goTo(PORTAL_PAGES.TRACK)}
              >
                Track Complaint Status
              </button>
            )}
          </article>
        </section>

        <section className="ped-panel" aria-labelledby="ped-notices-heading">
          <h2 id="ped-notices-heading" className="ped-panel-title">
            Recent Corridor Notices (Sample Alerts)
          </h2>
          <ul className="ped-notices-list">
            {PEDESTRIAN_NOTICES.map((notice) => (
              <li key={notice.id} className="ped-notice-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <h3>{notice.title}</h3>
                  <span
                    className={`ped-badge ${
                      notice.level === 'warning' ? 'ped-badge--caution' : 'ped-badge--info'
                    }`}
                  >
                    {notice.level === 'warning' ? 'Detour Active' : 'Service Update'}
                  </span>
                </div>
                <p>{notice.detail}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
