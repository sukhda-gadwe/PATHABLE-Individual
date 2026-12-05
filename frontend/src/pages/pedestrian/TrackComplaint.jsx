import React, { useEffect, useRef, useState } from 'react';
import ComplaintStatus from '../../components/pedestrian/ComplaintStatus';
import PedestrianHeader from '../../components/pedestrian/PedestrianHeader';
import {
  COMPLAINT_STAGES,
  INITIAL_COMPLAINTS,
  PORTAL_PAGES,
} from '../../data/pedestrianMockData';
import '../../styles/pedestrian.css';

/**
 * TrackComplaint Page
 * Allows pedestrians to search by complaint ID, filter by stage, and view detailed progress.
 */
export default function TrackComplaint({
  user,
  complaints = INITIAL_COMPLAINTS,
  initialComplaintId = '',
  onNavigate,
  onLogout,
  hideHeader = false,
}) {
  const [searchId, setSearchId] = useState(initialComplaintId);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(
    initialComplaintId || complaints[0]?.id || ''
  );
  const [isLoading, setIsLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [validationError, setValidationError] = useState('');
  const timerRef = useRef(null);
  const hasNavigation = typeof onNavigate === 'function';

  useEffect(() => {
    if (initialComplaintId) {
      setSearchId(initialComplaintId);
      setSelectedId(initialComplaintId);
      setStatusFilter('All');
      setLookupError('');
    }
  }, [initialComplaintId]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const filteredComplaints = complaints.filter((item) =>
    statusFilter === 'All' ? true : item.status === statusFilter
  );

  const activeComplaint =
    filteredComplaints.find((item) => item.id.toLowerCase() === selectedId.toLowerCase()) ||
    null;

  const handleFilterChange = (nextFilter) => {
    setStatusFilter(nextFilter);
    setValidationError('');
    setLookupError('');

    const nextFiltered = complaints.filter((item) =>
      nextFilter === 'All' ? true : item.status === nextFilter
    );
    const stillVisible = nextFiltered.some(
      (item) => item.id.toLowerCase() === selectedId.toLowerCase()
    );
    if (!stillVisible) {
      const fallbackId = nextFiltered[0]?.id || '';
      setSelectedId(fallbackId);
      setSearchId(fallbackId);
    }
  };

  const handleLookup = (event) => {
    event.preventDefault();
    const trimmed = searchId.trim();
    setValidationError('');
    setLookupError('');

    if (!trimmed) {
      setValidationError('Enter a complaint reference ID (for example, PATH-2026-1042).');
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    setIsLoading(true);

    timerRef.current = setTimeout(() => {
      const match = complaints.find(
        (item) => item.id.toLowerCase() === trimmed.toLowerCase()
      );
      if (match) {
        if (statusFilter !== 'All' && match.status !== statusFilter) {
          setStatusFilter('All');
        }
        setSelectedId(match.id);
        setLookupError('');
      } else {
        setSelectedId('');
        setLookupError(
          `No mock complaint found with ID "${trimmed}". Select one from the list or try PATH-2026-1042.`
        );
      }
      setIsLoading(false);
    }, 300);
  };

  const handleSelectComplaint = (id) => {
    setValidationError('');
    setLookupError('');
    setSearchId(id);
    setSelectedId(id);
  };

  return (
    <div className="pedestrian-portal">
      {!hideHeader && (
        <PedestrianHeader
          currentPage={PORTAL_PAGES.TRACK}
          onNavigate={onNavigate}
          user={user}
          onLogout={onLogout}
        />
      )}

      <main id="pedestrian-main-content" className="ped-main" tabIndex={-1}>
        <div className="ped-page-header">
          {hasNavigation && (
            <div className="ped-breadcrumbs">
              <button
                type="button"
                className="ped-btn ped-btn--ghost ped-btn--sm"
                onClick={() => onNavigate(PORTAL_PAGES.DASHBOARD)}
              >
                Back to Dashboard
              </button>
            </div>
          )}
          <h1 className="ped-page-title">Track Complaint Status</h1>
          <p className="ped-page-subtitle">
            Search by reference number or pick a report below to monitor review and field-team
            progress.
          </p>
        </div>

        <div className="ped-banner ped-banner--info" role="note">
          <strong>Mock Tracking Data:</strong> Complaint statuses reflect sample records plus any
          reports submitted during this session.
        </div>

        <div className="ped-track-layout">
          <section className="ped-panel" aria-labelledby="ped-lookup-heading">
            <h2 id="ped-lookup-heading" className="ped-panel-title">
              Find a Report
            </h2>

            <form className="ped-form" onSubmit={handleLookup} noValidate>
              <div className="ped-field">
                <label className="ped-label" htmlFor="ped-track-search">
                  Reference ID
                </label>
                <div className="ped-input-row">
                  <input
                    id="ped-track-search"
                    type="text"
                    className="ped-input"
                    placeholder="e.g., PATH-2026-1042"
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    aria-invalid={Boolean(validationError)}
                    aria-describedby={validationError ? 'ped-track-error' : undefined}
                    disabled={isLoading}
                  />
                  <button type="submit" className="ped-btn ped-btn--primary" disabled={isLoading}>
                    Find
                  </button>
                </div>
                {validationError && (
                  <p id="ped-track-error" className="ped-field-error" role="alert">
                    {validationError}
                  </p>
                )}
              </div>

              <div className="ped-field">
                <label className="ped-label" htmlFor="ped-track-filter">
                  Filter by Stage
                </label>
                <select
                  id="ped-track-filter"
                  className="ped-select"
                  value={statusFilter}
                  onChange={(e) => handleFilterChange(e.target.value)}
                >
                  <option value="All">All Stages ({complaints.length})</option>
                  {COMPLAINT_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
            </form>

            <h3 style={{ margin: '1.15rem 0 0.25rem', fontSize: '0.98rem' }}>
              Submitted Reports ({filteredComplaints.length})
            </h3>

            {filteredComplaints.length === 0 ? (
              <p className="ped-hint">No reports match the selected stage filter.</p>
            ) : (
              <ul className="ped-complaint-list">
                {filteredComplaints.map((item) => {
                  const isActive = activeComplaint?.id === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`ped-complaint-item-btn ${
                          isActive ? 'ped-complaint-item-btn--active' : ''
                        }`}
                        aria-pressed={isActive}
                        onClick={() => handleSelectComplaint(item.id)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <strong>{item.id}</strong>
                          <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{item.status}</span>
                        </div>
                        <div style={{ fontSize: '0.92rem', marginTop: '0.25rem' }}>{item.title}</div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <ComplaintStatus
            complaint={activeComplaint}
            isLoading={isLoading}
            error={lookupError}
            emptyMessage={
              filteredComplaints.length === 0
                ? `No complaints match the "${statusFilter}" stage. Choose another filter or select "All Stages".`
                : ''
            }
          />
        </div>
      </main>
    </div>
  );
}
