import React from 'react';
import { COMPLAINT_STAGES } from '../../data/pedestrianMockData';

const STATUS_CLASS_MAP = {
  Submitted: 'ped-badge--submitted',
  'Under Review': 'ped-badge--review',
  'Assigned to Field Team': 'ped-badge--assigned',
  Resolved: 'ped-badge--resolved',
};

/**
 * Reusable component displaying a complaint's progress stepper, metadata, and timeline.
 */
export default function ComplaintStatus({
  complaint = null,
  isLoading = false,
  error = '',
  emptyMessage = '',
}) {
  if (isLoading) {
    return (
      <section className="ped-panel" aria-live="polite">
        <div className="ped-loading-box" role="status">
          <span className="ped-spinner" aria-hidden="true" />
          <span>Fetching complaint status...</span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="ped-panel" aria-live="assertive">
        <div className="ped-banner ped-banner--error" role="alert" style={{ marginBottom: 0 }}>
          <strong>Complaint lookup error:</strong> {error}
        </div>
      </section>
    );
  }

  if (!complaint) {
    return (
      <section className="ped-panel" aria-labelledby="ped-complaint-empty-heading">
        <h2 id="ped-complaint-empty-heading" className="ped-panel-title">
          Complaint Progress
        </h2>
        <p className="ped-hint" style={{ margin: 0 }}>
          {emptyMessage || (
            <>
              Select a report from the list or search by reference ID (for example,{' '}
              <code>PATH-2026-1042</code>) to inspect its current status and resolution timeline.
            </>
          )}
        </p>
      </section>
    );
  }

  const currentStageIndex = COMPLAINT_STAGES.indexOf(complaint.status);
  const badgeClass = STATUS_CLASS_MAP[complaint.status] || 'ped-badge--info';

  return (
    <section className="ped-panel" aria-labelledby="ped-complaint-detail-heading" aria-live="polite">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'flex-start' }}>
        <div>
          <span className="ped-detail-label">Reference ID: {complaint.id}</span>
          <h2 id="ped-complaint-detail-heading" className="ped-panel-title" style={{ margin: '0.2rem 0 0' }}>
            {complaint.title}
          </h2>
        </div>
        <span className={`ped-badge ${badgeClass}`}>{complaint.status}</span>
      </div>

      <ol className="ped-stepper" aria-label="Complaint progress stages">
        {COMPLAINT_STAGES.map((stage, index) => {
          const isDone = currentStageIndex > index || complaint.status === 'Resolved';
          const isCurrent = currentStageIndex === index && complaint.status !== 'Resolved';
          const stepClass = isDone
            ? 'ped-step--done'
            : isCurrent
              ? 'ped-step--current'
              : '';

          return (
            <li
              key={stage}
              className={`ped-step ${stepClass}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <span style={{ display: 'block', fontSize: '0.78rem', opacity: 0.85 }}>
                Step {index + 1} {isDone ? '(Complete)' : isCurrent ? '(Current)' : ''}
              </span>
              <strong>{stage}</strong>
            </li>
          );
        })}
      </ol>

      <div className="ped-details-grid">
        <div>
          <span className="ped-detail-label">Category</span>
          <span>{complaint.category}</span>
        </div>
        <div>
          <span className="ped-detail-label">Severity</span>
          <span style={{ textTransform: 'capitalize' }}>{complaint.severity}</span>
        </div>
        <div>
          <span className="ped-detail-label">Location</span>
          <span>{complaint.location}</span>
        </div>
        <div>
          <span className="ped-detail-label">Assigned Unit</span>
          <span>{complaint.assignedUnit || 'Pending assignment'}</span>
        </div>
        <div>
          <span className="ped-detail-label">Submitted</span>
          <span>{complaint.submittedAt}</span>
        </div>
        <div>
          <span className="ped-detail-label">Last Updated</span>
          <span>{complaint.updatedAt}</span>
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ margin: '0 0 0.35rem', fontSize: '1rem' }}>Reported Description</h3>
        <p style={{ margin: 0, color: '#334155' }}>{complaint.description}</p>
        {complaint.impacts?.length > 0 && (
          <p className="ped-hint" style={{ marginTop: '0.45rem' }}>
            <strong>Affected groups:</strong> {complaint.impacts.join(', ')}
          </p>
        )}
        {complaint.attachmentName && (
          <p className="ped-hint" style={{ marginTop: '0.25rem' }}>
            <strong>Attachment (mock):</strong> {complaint.attachmentName}
          </p>
        )}
      </div>

      <div>
        <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>Activity Timeline</h3>
        <ul className="ped-timeline">
          {(complaint.timeline || []).map((entry, idx) => (
            <li key={`${entry.stage}-${idx}`} className="ped-timeline-item">
              <span className="ped-timeline-date">
                {entry.date} — {entry.stage}
              </span>
              <span>{entry.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
