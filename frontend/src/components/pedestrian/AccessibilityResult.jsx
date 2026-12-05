import React from 'react';
import { MOBILITY_PROFILES } from '../../data/pedestrianMockData';

const STATUS_BADGE_MAP = {
  accessible: { className: 'ped-badge--accessible', text: 'Accessible' },
  caution: { className: 'ped-badge--caution', text: 'Caution' },
  barrier: { className: 'ped-badge--barrier', text: 'Barrier' },
};

/**
 * Reusable panel presenting overall route accessibility score and segment details.
 */
export default function AccessibilityResult({
  route = null,
  selectedSegmentId = null,
  onSelectSegment,
  onReportIssue,
  isLoading = false,
  error = '',
}) {
  if (isLoading) {
    return (
      <section className="ped-panel" aria-live="polite">
        <div className="ped-loading-box" role="status">
          <span className="ped-spinner" aria-hidden="true" />
          <span>Evaluating corridor accessibility from sample data...</span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="ped-panel" aria-live="assertive">
        <div className="ped-banner ped-banner--error" role="alert" style={{ marginBottom: 0 }}>
          <strong>Unable to load route:</strong> {error}
        </div>
      </section>
    );
  }

  if (!route) {
    return (
      <section className="ped-panel" aria-labelledby="ped-result-empty-heading">
        <h2 id="ped-result-empty-heading" className="ped-panel-title">
          Accessibility Breakdown
        </h2>
        <p className="ped-hint" style={{ margin: 0 }}>
          Submit a starting point and destination in the route planner to review surface quality,
          curb cuts, slope, and potential barriers along each segment.
        </p>
      </section>
    );
  }

  const overallBadge = STATUS_BADGE_MAP[route.overallStatus] || STATUS_BADGE_MAP.caution;
  const profileLabel =
    MOBILITY_PROFILES.find((p) => p.id === route.selectedProfile)?.label || 'General Pedestrian';

  return (
    <section className="ped-panel" aria-labelledby="ped-result-heading" aria-live="polite">
      {route.isCustomSimulation && (
        <div className="ped-banner ped-banner--warning" role="note">
          <strong>Simulated Mock Preview:</strong> No live routing backend is connected. Displayed
          segments are placeholder data for your entered route.
        </div>
      )}

      <div className="ped-result-summary">
        <div style={{ flex: 1, minWidth: '220px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
            <h2 id="ped-result-heading" className="ped-panel-title" style={{ margin: 0 }}>
              {route.overallLabel}
            </h2>
            <span className={`ped-badge ${overallBadge.className}`}>{overallBadge.text}</span>
          </div>
          <p style={{ margin: '0.25rem 0', color: '#334155' }}>{route.summary}</p>
          <div className="ped-meta-strip">
            <span>
              <strong>Distance:</strong> {route.distanceText}
            </span>
            <span>
              <strong>Est. Walk Time:</strong> {route.estimatedMinutes} min
            </span>
            <span>
              <strong>Selected Profile:</strong> {profileLabel}
            </span>
          </div>
          <p className="ped-hint" style={{ margin: '0.45rem 0 0' }}>
            Note: In mock mode, segment assessments and accessibility scores use fixed sample
            corridor data and do not recalculate per mobility profile.
          </p>
        </div>

        <div className="ped-score-box" aria-label={`Accessibility score ${route.accessibilityScore} out of 100`}>
          <span className="ped-score-number">{route.accessibilityScore}%</span>
          <span className="ped-score-caption">Access Score</span>
        </div>
      </div>

      <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem' }}>
        Segment-by-Segment Continuity ({route.segments.length} segments)
      </h3>

      <ul className="ped-segment-list">
        {route.segments.map((segment, index) => {
          const segBadge = STATUS_BADGE_MAP[segment.status] || STATUS_BADGE_MAP.caution;
          const isSelected = selectedSegmentId === segment.id;

          return (
            <li key={segment.id}>
              <button
                type="button"
                className={`ped-segment-btn ${isSelected ? 'ped-segment-btn--selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelectSegment && onSelectSegment(segment.id)}
              >
                <div className="ped-segment-top">
                  <strong>
                    {index + 1}. {segment.name} ({segment.distance})
                  </strong>
                  <span className={`ped-badge ${segBadge.className}`}>{segBadge.text}</span>
                </div>

                <div className="ped-segment-specs">
                  <span>
                    <strong>Surface:</strong> {segment.surface}
                  </span>
                  <span>
                    <strong>Curb Cut:</strong> {segment.curbCut}
                  </span>
                  <span>
                    <strong>Slope:</strong> {segment.slope}
                  </span>
                  <span>
                    <strong>Lighting:</strong> {segment.lighting}
                  </span>
                </div>

                <p className="ped-hint" style={{ margin: '0.35rem 0 0', color: '#1e293b' }}>
                  {segment.note}
                </p>
              </button>
            </li>
          );
        })}
      </ul>

      {typeof onReportIssue === 'function' && (
        <div className="ped-btn-row" style={{ marginTop: '1.15rem' }}>
          <button
            type="button"
            className="ped-btn ped-btn--secondary"
            onClick={() => onReportIssue(route)}
          >
            Notice an Issue on This Route? Report Concern
          </button>
        </div>
      )}
    </section>
  );
}
