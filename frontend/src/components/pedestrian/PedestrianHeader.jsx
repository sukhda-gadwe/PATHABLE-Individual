import React from 'react';
import { PORTAL_PAGES } from '../../data/pedestrianMockData';

const NAV_ITEMS = [
  { id: PORTAL_PAGES.DASHBOARD, label: 'Dashboard' },
  { id: PORTAL_PAGES.ACCESSIBILITY, label: 'Continuous Accessibility' },
  { id: PORTAL_PAGES.REPORT, label: 'Report Concern' },
  { id: PORTAL_PAGES.TRACK, label: 'Track Complaint' },
];

/**
 * Shared accessible navigation header for Pedestrian Portal pages.
 * Accepts currentPage, onNavigate callback, optional user object, and onLogout.
 */
export default function PedestrianHeader({
  currentPage,
  onNavigate,
  user,
  onLogout,
  mainContentId = 'pedestrian-main-content',
}) {
  const hasNavigation = typeof onNavigate === 'function';
  const isAuthenticated = Boolean(user && !user.isGuest);

  const handleNavClick = (pageId) => {
    if (hasNavigation) {
      onNavigate(pageId);
    }
  };

  const handleSkipToMain = (event) => {
    event.preventDefault();
    if (typeof document !== 'undefined') {
      const target = document.getElementById(mainContentId);
      if (target && typeof target.focus === 'function') {
        target.focus();
      }
    }
  };

  const handleAuthAction = () => {
    if (typeof onLogout === 'function') {
      onLogout();
    } else if (hasNavigation) {
      onNavigate(PORTAL_PAGES.LOGIN);
    }
  };

  const canTriggerAuthAction = typeof onLogout === 'function' || hasNavigation;

  return (
    <>
      <a className="ped-skip-link" href={`#${mainContentId}`} onClick={handleSkipToMain}>
        Skip to main content
      </a>
      <header className="ped-header">
        <div className="ped-header-inner">
          <div className="ped-brand">
            <span className="ped-brand-mark" aria-hidden="true">
              P
            </span>
            <div>
              <p className="ped-brand-title">PATHABLE Pedestrian Portal</p>
              <p className="ped-brand-subtitle">Accessible Mobility &amp; Issue Reporting</p>
            </div>
          </div>

          {hasNavigation && (
            <nav className="ped-nav" aria-label="Pedestrian portal navigation">
              {NAV_ITEMS.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`ped-nav-btn ${isActive ? 'ped-nav-btn--active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavClick(item.id)}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="ped-user-bar">
            {isAuthenticated ? (
              <span>
                Signed in as <strong>{user.name}</strong>
              </span>
            ) : (
              <span>
                <strong>Guest Session</strong>
              </span>
            )}
            {canTriggerAuthAction && (
              <button
                type="button"
                className="ped-btn ped-btn--ghost ped-btn--sm"
                onClick={handleAuthAction}
              >
                {isAuthenticated ? 'Sign out' : 'Sign in'}
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
