import React, { useEffect, useRef, useState } from 'react';
import { PORTAL_PAGES } from '../../data/pedestrianMockData';
import '../../styles/pedestrian.css';

/**
 * PedestrianLogin Page
 * Accessible login interface for the PATHABLE Pedestrian Portal.
 * Simulates sign-in locally without hardcoded credentials or backend API calls.
 */
export default function PedestrianLogin({ onLoginSuccess, onNavigate }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const validate = () => {
    const nextErrors = {};
    const trimmedId = identifier.trim();

    if (!trimmedId) {
      nextErrors.identifier = 'Enter your email address or pedestrian username.';
    } else if (trimmedId.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedId)) {
      nextErrors.identifier = 'Enter a valid email address (for example, name@example.com).';
    } else if (trimmedId.length < 3) {
      nextErrors.identifier = 'Username must be at least 3 characters.';
    }

    if (!password) {
      nextErrors.password = 'Enter your password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const completeLogin = (userProfile) => {
    if (typeof onLoginSuccess === 'function') {
      onLoginSuccess(userProfile);
    }
    if (typeof onNavigate === 'function') {
      onNavigate(PORTAL_PAGES.DASHBOARD);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!validate()) return;

    setIsSubmitting(true);
    timerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      const displayName = identifier.trim().includes('@')
        ? identifier.trim().split('@')[0]
        : identifier.trim();

      completeLogin({
        name: displayName,
        identifier: identifier.trim(),
        isGuest: false,
        rememberMe,
      });
    }, 450);
  };

  const handleGuestAccess = () => {
    setFormError('');
    setErrors({});
    completeLogin({
      name: 'Guest Pedestrian',
      identifier: 'guest',
      isGuest: true,
      rememberMe: false,
    });
  };

  return (
    <div className="pedestrian-portal">
      <div className="ped-login-shell">
        <main className="ped-login-card" aria-labelledby="ped-login-title">
          <div className="ped-login-brand">
            <span className="ped-brand-mark" aria-hidden="true">
              P
            </span>
            <div>
              <h1 id="ped-login-title" style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>
                PATHABLE Pedestrian Portal
              </h1>
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#475569' }}>
                Sign in to plan accessible routes and track reports
              </p>
            </div>
          </div>

          <div className="ped-banner ped-banner--info" role="note">
            <strong>Prototype Notice:</strong> Authentication is simulated locally for Stage 2 UI
            preview. No real credentials or backend auth service are connected.
          </div>

          {formError && (
            <div className="ped-banner ped-banner--error" role="alert">
              {formError}
            </div>
          )}

          <form className="ped-form" onSubmit={handleSubmit} noValidate>
            <div className="ped-field">
              <label className="ped-label" htmlFor="ped-login-id">
                Email or Username <span className="ped-required" aria-hidden="true">*</span>
              </label>
              <input
                id="ped-login-id"
                type="text"
                autoComplete="username"
                className="ped-input"
                placeholder="e.g., pedestrian@example.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                aria-invalid={Boolean(errors.identifier)}
                aria-describedby={errors.identifier ? 'ped-login-id-error' : undefined}
                disabled={isSubmitting}
              />
              {errors.identifier && (
                <p id="ped-login-id-error" className="ped-field-error" role="alert">
                  {errors.identifier}
                </p>
              )}
            </div>

            <div className="ped-field">
              <label className="ped-label" htmlFor="ped-login-password">
                Password <span className="ped-required" aria-hidden="true">*</span>
              </label>
              <div className="ped-input-row">
                <input
                  id="ped-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="ped-input"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'ped-login-pw-error' : undefined}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="ped-btn ped-btn--ghost"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  disabled={isSubmitting}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && (
                <p id="ped-login-pw-error" className="ped-field-error" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            <label className="ped-check-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isSubmitting}
              />
              <span>Keep my session preferences on this device (demo state)</span>
            </label>

            <button type="submit" className="ped-btn ped-btn--primary" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign In to Portal'}
            </button>
          </form>

          <hr className="ped-login-divider" />

          <div className="ped-field">
            <p className="ped-hint" style={{ margin: '0 0 0.5rem' }}>
              Want to explore route accessibility and reporting right away?
            </p>
            <button
              type="button"
              className="ped-btn ped-btn--secondary"
              onClick={handleGuestAccess}
              disabled={isSubmitting}
            >
              Continue as Guest Pedestrian
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
