import React, { useRef, useState } from 'react';
import {
  ACCESSIBILITY_IMPACTS,
  ISSUE_CATEGORIES,
  SEVERITY_LEVELS,
} from '../../data/pedestrianMockData';

/**
 * Reusable accessible form for submitting pedestrian accessibility concerns.
 * Calls onSubmitReport(formPayload) when validated.
 */
export default function ReportForm({
  initialLocation = '',
  isSubmitting = false,
  submitError = '',
  onSubmitReport,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ISSUE_CATEGORIES[0]);
  const [severity, setSeverity] = useState('medium');
  const [location, setLocation] = useState(initialLocation);
  const [description, setDescription] = useState('');
  const [impacts, setImpacts] = useState(['Wheelchair / Scooter users']);
  const [attachmentName, setAttachmentName] = useState('');
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  const toggleImpact = (impact) => {
    setImpacts((prev) =>
      prev.includes(impact) ? prev.filter((item) => item !== impact) : [...prev, impact]
    );
  };

  const handleUseSampleLocation = () => {
    setLocation('Civic Ave & 5th St Crosswalk (Mock GPS Coordinates: 12.9716, 77.5946)');
    setErrors((prev) => ({ ...prev, location: '' }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setAttachmentName(file ? file.name : '');
  };

  const validate = () => {
    const nextErrors = {};
    if (!title.trim() || title.trim().length < 5) {
      nextErrors.title = 'Please enter a short summary (at least 5 characters).';
    }
    if (!location.trim() || location.trim().length < 5) {
      nextErrors.location = 'Please specify the street, crossing, or landmark.';
    }
    if (!description.trim() || description.trim().length < 15) {
      nextErrors.description = 'Please describe the barrier in at least 15 characters.';
    }
    if (impacts.length === 0) {
      nextErrors.impacts = 'Select at least one affected pedestrian group.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    if (typeof onSubmitReport === 'function') {
      onSubmitReport({
        title: title.trim(),
        category,
        severity,
        location: location.trim(),
        description: description.trim(),
        impacts,
        attachmentName,
      });
    }
  };

  const handleReset = () => {
    setTitle('');
    setCategory(ISSUE_CATEGORIES[0]);
    setSeverity('medium');
    setLocation('');
    setDescription('');
    setImpacts(['Wheelchair / Scooter users']);
    setAttachmentName('');
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <section className="ped-panel" aria-labelledby="ped-report-form-heading">
      <h2 id="ped-report-form-heading" className="ped-panel-title">
        Accessibility Issue Details
      </h2>

      {submitError && (
        <div className="ped-banner ped-banner--error" role="alert">
          <strong>Submission failed:</strong> {submitError}
        </div>
      )}

      <form className="ped-form" onSubmit={handleSubmit} noValidate>
        <div className="ped-field">
          <label className="ped-label" htmlFor="ped-issue-title">
            Issue Summary <span className="ped-required" aria-hidden="true">*</span>
          </label>
          <input
            id="ped-issue-title"
            type="text"
            className="ped-input"
            placeholder="e.g., Blocked curb ramp outside South Gate"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'ped-title-error' : undefined}
            disabled={isSubmitting}
          />
          {errors.title && (
            <p id="ped-title-error" className="ped-field-error" role="alert">
              {errors.title}
            </p>
          )}
        </div>

        <div className="ped-form-grid">
          <div className="ped-field">
            <label className="ped-label" htmlFor="ped-issue-category">
              Category
            </label>
            <select
              id="ped-issue-category"
              className="ped-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isSubmitting}
            >
              {ISSUE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="ped-field">
            <label className="ped-label" htmlFor="ped-issue-severity">
              Severity Level
            </label>
            <select
              id="ped-issue-severity"
              className="ped-select"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              disabled={isSubmitting}
            >
              {SEVERITY_LEVELS.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="ped-field">
          <label className="ped-label" htmlFor="ped-issue-location">
            Location or Nearest Landmark <span className="ped-required" aria-hidden="true">*</span>
          </label>
          <div className="ped-input-row">
            <input
              id="ped-issue-location"
              type="text"
              className="ped-input"
              placeholder="e.g., Corner of Civic Ave and 4th St, Northbound"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? 'ped-location-error' : 'ped-location-hint'}
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="ped-btn ped-btn--ghost"
              onClick={handleUseSampleLocation}
              disabled={isSubmitting}
            >
              Use Sample Location
            </button>
          </div>
          <span id="ped-location-hint" className="ped-hint">
            Use the button to fill a sample location (live browser geolocation is not wired yet).
          </span>
          {errors.location && (
            <p id="ped-location-error" className="ped-field-error" role="alert">
              {errors.location}
            </p>
          )}
        </div>

        <div className="ped-field">
          <label className="ped-label" htmlFor="ped-issue-description">
            Detailed Description <span className="ped-required" aria-hidden="true">*</span>
          </label>
          <textarea
            id="ped-issue-description"
            className="ped-textarea"
            placeholder="Describe the obstacle, sidewalk condition, or missing signal so field crews can locate and resolve it."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'ped-description-error' : undefined}
            disabled={isSubmitting}
          />
          {errors.description && (
            <p id="ped-description-error" className="ped-field-error" role="alert">
              {errors.description}
            </p>
          )}
        </div>

        <fieldset className="ped-fieldset" aria-describedby={errors.impacts ? 'ped-impacts-error' : undefined}>
          <legend className="ped-legend">
            Who is affected? <span className="ped-required" aria-hidden="true">*</span>
          </legend>
          <div className="ped-check-grid">
            {ACCESSIBILITY_IMPACTS.map((impact) => (
              <label key={impact} className="ped-check-label">
                <input
                  type="checkbox"
                  checked={impacts.includes(impact)}
                  onChange={() => toggleImpact(impact)}
                  disabled={isSubmitting}
                />
                <span>{impact}</span>
              </label>
            ))}
          </div>
          {errors.impacts && (
            <p id="ped-impacts-error" className="ped-field-error" role="alert" style={{ marginTop: '0.5rem' }}>
              {errors.impacts}
            </p>
          )}
        </fieldset>

        <div className="ped-field">
          <label className="ped-label" htmlFor="ped-issue-photo">
            Optional Photo Attachment (Local Preview Only)
          </label>
          <input
            ref={fileInputRef}
            id="ped-issue-photo"
            type="file"
            accept="image/*"
            className="ped-input"
            onChange={handleFileChange}
            disabled={isSubmitting}
          />
          {attachmentName && (
            <span className="ped-hint">Selected file: {attachmentName} (not uploaded — mock mode)</span>
          )}
        </div>

        <div className="ped-btn-row">
          <button type="submit" className="ped-btn ped-btn--primary" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting Report...' : 'Submit Accessibility Report'}
          </button>
          <button
            type="button"
            className="ped-btn ped-btn--ghost"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            Reset Form
          </button>
        </div>
      </form>
    </section>
  );
}
