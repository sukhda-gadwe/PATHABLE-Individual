import React from 'react';

const STATUS_COLOR = {
  accessible: '#16a34a',
  caution: '#d97706',
  barrier: '#dc2626',
};

const STATUS_LABEL = {
  accessible: 'Accessible',
  caution: 'Caution',
  barrier: 'Barrier',
};

/**
 * RouteMap Component
 *
 * Prepared for future integration with Leaflet + OpenStreetMap (`leaflet` and `react-leaflet`).
 * Until map dependencies and live routing services are installed in the central PATHABLE app,
 * this component renders a clearly labeled schematic placeholder with segment status indicators
 * and keyboard-accessible segment selection buttons.
 *
 * Expected integration props:
 * - route: { origin, destination, segments: Array<{ id, name, status, distance }> } | null
 * - selectedSegmentId: string | null
 * - onSelectSegment: (segmentId: string) => void
 * - isLoading: boolean
 */
export default function RouteMap({
  route = null,
  selectedSegmentId = null,
  onSelectSegment,
  isLoading = false,
}) {
  const segments = route?.segments || [];
  const canSelect = typeof onSelectSegment === 'function';

  return (
    <section className="ped-panel" aria-labelledby="ped-route-map-heading">
      <div className="ped-map-header">
        <div>
          <h2 id="ped-route-map-heading" className="ped-panel-title" style={{ marginBottom: '0.15rem' }}>
            Route Map Preview
          </h2>
          <p className="ped-hint" style={{ margin: 0 }}>
            Temporary Map Placeholder (Leaflet + OpenStreetMap integration pending)
          </p>
        </div>
        <span className="ped-badge ped-badge--info">Placeholder View</span>
      </div>

      {isLoading ? (
        <div className="ped-loading-box" role="status" aria-live="polite">
          <span className="ped-spinner" aria-hidden="true" />
          <span>Loading route preview...</span>
        </div>
      ) : (
        <div className="ped-map-canvas" role="region" aria-label="Schematic route map placeholder">
          {!route ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
              <p style={{ margin: '0 0 0.4rem', fontWeight: 700 }}>
                No route selected yet
              </p>
              <p className="ped-hint" style={{ margin: 0 }}>
                Enter a starting point and destination to preview segment-by-segment accessibility.
              </p>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="ped-badge ped-badge--info">Start: {route.origin}</span>
                <span className="ped-badge ped-badge--info">End: {route.destination}</span>
              </div>

              <svg
                className="ped-map-svg"
                viewBox="0 0 640 150"
                aria-hidden="true"
              >
                <line
                  x1="50"
                  y1="75"
                  x2="590"
                  y2="75"
                  stroke="#cbd5e1"
                  strokeWidth="12"
                  strokeLinecap="round"
                />

                {segments.map((seg, idx) => {
                  const total = Math.max(segments.length, 1);
                  const stepWidth = 540 / total;
                  const x1 = 50 + idx * stepWidth;
                  const x2 = x1 + stepWidth;
                  const midX = (x1 + x2) / 2;
                  const strokeColor = STATUS_COLOR[seg.status] || '#0f4c81';
                  const isSelected = selectedSegmentId === seg.id;

                  return (
                    <g
                      key={seg.id}
                      style={{ cursor: canSelect ? 'pointer' : 'default' }}
                      onClick={() => canSelect && onSelectSegment(seg.id)}
                    >
                      <line
                        x1={x1}
                        y1="75"
                        x2={x2}
                        y2="75"
                        stroke={strokeColor}
                        strokeWidth={isSelected ? '12' : '8'}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={midX}
                        cy="75"
                        r={isSelected ? '14' : '11'}
                        fill="#ffffff"
                        stroke={strokeColor}
                        strokeWidth="4"
                      />
                      <text
                        x={midX}
                        y="79"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#0f172a"
                      >
                        {idx + 1}
                      </text>
                      <text
                        x={midX}
                        y="112"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill="#334155"
                      >
                        {seg.distance}
                      </text>
                    </g>
                  );
                })}

                <circle cx="50" cy="75" r="10" fill="#0f4c81" />
                <text x="50" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f4c81">
                  Origin
                </text>

                <circle cx="590" cy="75" r="10" fill="#0f4c81" />
                <text x="590" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f4c81">
                  Dest
                </text>
              </svg>

              {canSelect && segments.length > 0 && (
                <div
                  className="ped-map-segments-bar"
                  role="group"
                  aria-label="Interactive route segments on map"
                >
                  {segments.map((seg, idx) => {
                    const isSelected = selectedSegmentId === seg.id;
                    const statusLabel = STATUS_LABEL[seg.status] || 'Caution';
                    const dotClass =
                      seg.status === 'accessible'
                        ? 'ped-dot--accessible'
                        : seg.status === 'barrier'
                          ? 'ped-dot--barrier'
                          : 'ped-dot--caution';

                    return (
                      <button
                        key={seg.id}
                        type="button"
                        className={`ped-map-seg-btn ${
                          isSelected ? 'ped-map-seg-btn--selected' : ''
                        }`}
                        aria-pressed={isSelected}
                        aria-label={`Segment ${idx + 1}: ${seg.name}, ${seg.distance}, status ${statusLabel}`}
                        onClick={() => onSelectSegment(seg.id)}
                      >
                        <span className={`ped-dot ${dotClass}`} aria-hidden="true" />
                        <span>
                          Seg {idx + 1}: {seg.distance} ({statusLabel})
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="ped-map-legend" aria-label="Map segment status legend">
                <span className="ped-legend-item">
                  <span className="ped-dot ped-dot--accessible" aria-hidden="true" />
                  Accessible
                </span>
                <span className="ped-legend-item">
                  <span className="ped-dot ped-dot--caution" aria-hidden="true" />
                  Caution / Moderate Barrier
                </span>
                <span className="ped-legend-item">
                  <span className="ped-dot ped-dot--barrier" aria-hidden="true" />
                  Blocked / Barrier
                </span>
              </div>
            </>
          )}
        </div>
      )}

      <div className="ped-map-tech-note">
        <strong>Map Integration Note:</strong> This schematic is a temporary placeholder. No real
        map tiles or live routing calculations are running here. To enable interactive maps in the
        central app, install <code>leaflet</code> and <code>react-leaflet</code> and connect
        OpenStreetMap tiles plus a pedestrian routing API.
      </div>
    </section>
  );
}
