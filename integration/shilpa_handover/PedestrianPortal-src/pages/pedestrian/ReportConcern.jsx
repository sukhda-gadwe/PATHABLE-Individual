import React, { useEffect, useRef, useState } from 'react';
import PedestrianHeader from '../../components/pedestrian/PedestrianHeader';
import ReportForm from '../../components/pedestrian/ReportForm';
import { PORTAL_PAGES } from '../../data/pedestrianMockData';
import '../../styles/pedestrian.css';

function formatTimestamp(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function generateUniqueComplaintId(existingIds, localUsedIds) {
  const taken = new Set([...existingIds, ...localUsedIds]);
  let nextNum = 2001;
  taken.forEach((id) => {
    const match = /^PATH-2026-(\d+)$/i.exec(id);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed >= nextNum) {
        nextNum = parsed + 1;
      }
    }
  });
  let candidate = `PATH-2026-${nextNum}`;
  while (taken.has(candidate)) {
    nextNum += 1;
    candidate = `PATH-2026-${nextNum}`;
  }
  return candidate;
}

/**
 * ReportConcern Page
 * Allows pedestrians to submit an accessibility barrier report (stored in local mock state).
 */
export default function ReportConcern({
  user,
  initialLocation = '',
  existingIds = [],
  onAddComplaint,
  onNavigate,
  onLogout,
  hideHeader = false,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedReport, setSubmittedReport] = useState(null);
  const timerRef = useRef(null);
  const usedIdsRef = useRef(new Set());
  const hasNavigation = typeof onNavigate === 'function';

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleReportSubmit = (formData) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSubmitError('');
    setIsSubmitting(true);

    timerRef.current = setTimeout(() => {
      const now = formatTimestamp(new Date());
      const uniqueId = generateUniqueComplaintId(existingIds, usedIdsRef.current);
      usedIdsRef.current.add(uniqueId);
      const newComplaint = {
        id: uniqueId,
        ...formData,
        status: 'Submitted',
        submittedAt: now,
        updatedAt: now,
        assignedUnit: 'Pending Triage (Mock)',
        timeline: [
          {
            stage: 'Submitted',
            date: now,
            note: 'Report created in Pedestrian Portal (local mock session).',
          },
        ],
      };

      if (typeof onAddComplaint === 'function') {
        onAddComplaint(newComplaint);
      }

      setSubmittedReport(newComplaint);
      setIsSubmitting(false);
    }, 450);
  };

  return (
    <div className="pedestrian-portal">
      {!hideHeader && (
        <PedestrianHeader
          currentPage={PORTAL_PAGES.REPORT}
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
          <h1 className="ped-page-title">Report Accessibility Concern</h1>
          <p className="ped-page-subtitle">
            Help improve pedestrian safety by reporting blocked sidewalks, missing curb ramps,
            damaged tactile paving, or faulty crossing signals.
          </p>
        </div>

        <div className="ped-banner ped-banner--info" role="note">
          <strong>Mock Submission Mode:</strong> Submitted reports are saved only in your current
          browser session so you can test tracking; no data is sent to a backend server.
        </div>

        {submittedReport ? (
          <section className="ped-panel" aria-live="polite">
            <div className="ped-banner ped-banner--success" role="status">
              <strong>Report Logged (Local Mock):</strong> Reference ID{' '}
              <code>{submittedReport.id}</code> has been created for &ldquo;{submittedReport.title}
              &rdquo;.
            </div>

            <div className="ped-details-grid">
              <div>
                <span className="ped-detail-label">Reference ID</span>
                <span>{submittedReport.id}</span>
              </div>
              <div>
                <span className="ped-detail-label">Category</span>
                <span>{submittedReport.category}</span>
              </div>
              <div>
                <span className="ped-detail-label">Location</span>
                <span>{submittedReport.location}</span>
              </div>
              <div>
                <span className="ped-detail-label">Current Status</span>
                <span>{submittedReport.status}</span>
              </div>
            </div>

            <div className="ped-btn-row">
              {hasNavigation && (
                <button
                  type="button"
                  className="ped-btn ped-btn--primary"
                  onClick={() =>
                    onNavigate(PORTAL_PAGES.TRACK, { complaintId: submittedReport.id })
                  }
                >
                  Track This Complaint
                </button>
              )}
              <button
                type="button"
                className="ped-btn ped-btn--secondary"
                onClick={() => setSubmittedReport(null)}
              >
                Submit Another Concern
              </button>
            </div>
          </section>
        ) : (
          <ReportForm
            key={initialLocation || 'default-report-form'}
            initialLocation={initialLocation}
            isSubmitting={isSubmitting}
            submitError={submitError}
            onSubmitReport={handleReportSubmit}
          />
        )}
      </main>
    </div>
  );
}
