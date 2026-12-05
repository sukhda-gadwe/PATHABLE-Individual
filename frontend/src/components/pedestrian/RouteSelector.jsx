import React, { useState } from 'react';
import { MOBILITY_PROFILES, SAMPLE_LOCATIONS } from '../../data/pedestrianMockData';

const QUICK_ROUTE_PRESETS = [
  {
    label: 'Transit Hub -> Hospital (Accessible)',
    origin: 'Central Transit Hub',
    destination: 'City General Hospital',
  },
  {
    label: 'Library -> Metro North (Caution)',
    origin: 'Civic Library Plaza',
    destination: 'Metro North Station',
  },
  {
    label: 'Riverside Park -> Hub (Barrier)',
    origin: 'Riverside Community Park',
    destination: 'Central Transit Hub',
  },
];

/**
 * Reusable route input and mobility preference selector.
 * Validates origin and destination before invoking onSearch({ origin, destination, profile }).
 */
export default function RouteSelector({
  initialOrigin = '',
  initialDestination = '',
  initialProfile = 'wheelchair',
  isLoading = false,
  onSearch,
  onReset,
  onProfileChange,
}) {
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [profile, setProfile] = useState(initialProfile);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    const trimmedOrigin = origin.trim();
    const trimmedDest = destination.trim();

    if (!trimmedOrigin) {
      nextErrors.origin = 'Please enter a starting location.';
    } else if (trimmedOrigin.length < 3) {
      nextErrors.origin = 'Starting location must be at least 3 characters.';
    }

    if (!trimmedDest) {
      nextErrors.destination = 'Please enter a destination.';
    } else if (trimmedDest.length < 3) {
      nextErrors.destination = 'Destination must be at least 3 characters.';
    } else if (trimmedOrigin && trimmedOrigin.toLowerCase() === trimmedDest.toLowerCase()) {
      nextErrors.destination = 'Destination must be different from the starting location.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    if (typeof onSearch === 'function') {
      onSearch({
        origin: origin.trim(),
        destination: destination.trim(),
        profile,
      });
    }
  };

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
    setErrors({});
  };

  const handlePreset = (preset) => {
    setOrigin(preset.origin);
    setDestination(preset.destination);
    setErrors({});
    if (typeof onSearch === 'function') {
      onSearch({
        origin: preset.origin,
        destination: preset.destination,
        profile,
      });
    }
  };

  const handleClear = () => {
    setOrigin('');
    setDestination('');
    setErrors({});
    if (typeof onReset === 'function') {
      onReset();
    }
  };

  const handleProfileSelect = (nextProfile) => {
    setProfile(nextProfile);
    if (typeof onProfileChange === 'function') {
      onProfileChange(nextProfile);
    }
  };

  return (
    <section className="ped-panel" aria-labelledby="route-selector-heading">
      <h2 id="route-selector-heading" className="ped-panel-title">
        Plan &amp; Check Route
      </h2>

      <form className="ped-form" onSubmit={handleSubmit} noValidate>
        <div className="ped-field">
          <label className="ped-label" htmlFor="ped-route-origin">
            Starting Point <span className="ped-required" aria-hidden="true">*</span>
          </label>
          <input
            id="ped-route-origin"
            type="text"
            list="ped-sample-locations"
            className="ped-input"
            placeholder="e.g., Central Transit Hub"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            aria-invalid={Boolean(errors.origin)}
            aria-describedby={errors.origin ? 'ped-origin-error' : 'ped-origin-hint'}
            disabled={isLoading}
          />
          <span id="ped-origin-hint" className="ped-hint">
            Type any landmark or pick a sample location from suggestions.
          </span>
          {errors.origin && (
            <p id="ped-origin-error" className="ped-field-error" role="alert">
              {errors.origin}
            </p>
          )}
        </div>

        <div className="ped-btn-row">
          <button
            type="button"
            className="ped-btn ped-btn--ghost ped-btn--sm"
            onClick={handleSwap}
            disabled={isLoading || (!origin && !destination)}
            aria-label="Swap starting point and destination"
          >
            Swap Origin &amp; Destination
          </button>
        </div>

        <div className="ped-field">
          <label className="ped-label" htmlFor="ped-route-destination">
            Destination <span className="ped-required" aria-hidden="true">*</span>
          </label>
          <input
            id="ped-route-destination"
            type="text"
            list="ped-sample-locations"
            className="ped-input"
            placeholder="e.g., City General Hospital"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            aria-invalid={Boolean(errors.destination)}
            aria-describedby={errors.destination ? 'ped-dest-error' : undefined}
            disabled={isLoading}
          />
          {errors.destination && (
            <p id="ped-dest-error" className="ped-field-error" role="alert">
              {errors.destination}
            </p>
          )}
        </div>

        <datalist id="ped-sample-locations">
          {SAMPLE_LOCATIONS.map((loc) => (
            <option key={loc} value={loc} />
          ))}
        </datalist>

        <div className="ped-field">
          <label className="ped-label" htmlFor="ped-mobility-profile">
            Accessibility Profile
          </label>
          <select
            id="ped-mobility-profile"
            className="ped-select"
            value={profile}
            onChange={(e) => handleProfileSelect(e.target.value)}
            disabled={isLoading}
          >
            {MOBILITY_PROFILES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <span className="ped-hint">
            {MOBILITY_PROFILES.find((item) => item.id === profile)?.description}
          </span>
        </div>

        <div className="ped-btn-row">
          <button type="submit" className="ped-btn ped-btn--primary" disabled={isLoading}>
            {isLoading ? 'Checking Accessibility...' : 'Check Route Accessibility'}
          </button>
          <button
            type="button"
            className="ped-btn ped-btn--ghost"
            onClick={handleClear}
            disabled={isLoading}
          >
            Clear
          </button>
        </div>
      </form>

      <div style={{ marginTop: '1.2rem' }}>
        <p className="ped-label" style={{ marginBottom: '0.35rem' }}>
          Try Sample Mock Routes:
        </p>
        <div className="ped-quick-chips">
          {QUICK_ROUTE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="ped-chip"
              onClick={() => handlePreset(preset)}
              disabled={isLoading}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
