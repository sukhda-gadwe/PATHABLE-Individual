import React, { useEffect, useRef, useState } from 'react';
import AccessibilityResult from '../../components/pedestrian/AccessibilityResult';
import PedestrianHeader from '../../components/pedestrian/PedestrianHeader';
import RouteMap from '../../components/pedestrian/RouteMap';
import RouteSelector from '../../components/pedestrian/RouteSelector';
import { lookupMockRoute, PORTAL_PAGES } from '../../data/pedestrianMockData';
import '../../styles/pedestrian.css';

/**
 * ContinuousAccessibility Page
 * Allows pedestrians to check route continuity using RouteSelector, RouteMap, and AccessibilityResult.
 */
export default function ContinuousAccessibility({
  user,
  onNavigate,
  onLogout,
  hideHeader = false,
}) {
  const [route, setRoute] = useState(null);
  const [selectedSegmentId, setSelectedSegmentId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const timerRef = useRef(null);

  const hasNavigation = typeof onNavigate === 'function';

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSearch = ({ origin, destination, profile }) => {
    if (timerRef.current) clearTimeout(timerRef.current);

    setError('');
    setIsLoading(true);
    setSelectedSegmentId(null);

    timerRef.current = setTimeout(() => {
      try {
        const result = lookupMockRoute(origin, destination, profile);
        setRoute(result);
        setSelectedSegmentId(result.segments?.[0]?.id || null);
      } catch (err) {
        setError('Could not load mock route preview. Please try again.');
        setRoute(null);
      } finally {
        setIsLoading(false);
      }
    }, 350);
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRoute(null);
    setSelectedSegmentId(null);
    setError('');
    setIsLoading(false);
  };

  const handleReportIssue = (currentRoute) => {
    if (hasNavigation) {
      onNavigate(PORTAL_PAGES.REPORT, {
        prefillLocation: `${currentRoute.origin} to ${currentRoute.destination}`,
      });
    }
  };

  const handleProfileChange = (nextProfile) => {
    setRoute((prev) =>
      prev ? lookupMockRoute(prev.origin, prev.destination, nextProfile) : prev
    );
  };

  return (
    <div className="pedestrian-portal">
      {!hideHeader && (
        <PedestrianHeader
          currentPage={PORTAL_PAGES.ACCESSIBILITY}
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
          <h1 className="ped-page-title">Continuous Route Accessibility</h1>
          <p className="ped-page-subtitle">
            Evaluate sidewalk continuity, curb ramps, surface quality, and temporary barriers between
            your starting point and destination.
          </p>
        </div>

        <div className="ped-banner ped-banner--info" role="note">
          <strong>Mock Routing &amp; Map Placeholder:</strong> Route scores and segments use local
          sample data. Interactive Leaflet + OpenStreetMap routing will be connected during central
          integration.
        </div>

        <div className="ped-route-layout">
          <RouteSelector
            isLoading={isLoading}
            onSearch={handleSearch}
            onReset={handleReset}
            onProfileChange={handleProfileChange}
          />

          <div className="ped-route-results-col">
            <RouteMap
              route={route}
              selectedSegmentId={selectedSegmentId}
              onSelectSegment={setSelectedSegmentId}
              isLoading={isLoading}
            />

            <AccessibilityResult
              route={route}
              selectedSegmentId={selectedSegmentId}
              onSelectSegment={setSelectedSegmentId}
              onReportIssue={hasNavigation ? handleReportIssue : undefined}
              isLoading={isLoading}
              error={error}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
