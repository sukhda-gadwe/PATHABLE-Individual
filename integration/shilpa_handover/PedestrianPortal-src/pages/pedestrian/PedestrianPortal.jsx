import React, { useState } from 'react';
import { INITIAL_COMPLAINTS, PORTAL_PAGES } from '../../data/pedestrianMockData';
import ContinuousAccessibility from './ContinuousAccessibility';
import PedestrianDashboard from './PedestrianDashboard';
import PedestrianLogin from './PedestrianLogin';
import ReportConcern from './ReportConcern';
import TrackComplaint from './TrackComplaint';

/**
 * PedestrianPortal Module Container
 * Manages internal navigation, mock session user state, and shared session complaints
 * so all five pages work together seamlessly without requiring an external router.
 */
export default function PedestrianPortal({
  initialPage = PORTAL_PAGES.LOGIN,
  initialUser = null,
}) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [user, setUser] = useState(initialUser);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [reportPrefillLocation, setReportPrefillLocation] = useState('');
  const [selectedComplaintId, setSelectedComplaintId] = useState(
    INITIAL_COMPLAINTS[0]?.id || ''
  );

  const handleNavigate = (pageId, params = {}) => {
    if (pageId === PORTAL_PAGES.REPORT) {
      setReportPrefillLocation(params.prefillLocation ?? '');
    } else {
      setReportPrefillLocation('');
    }
    if (params.complaintId !== undefined) {
      setSelectedComplaintId(params.complaintId);
    }
    setCurrentPage(pageId);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUser(null);
    handleNavigate(PORTAL_PAGES.LOGIN);
  };

  const handleAddComplaint = (newComplaint) => {
    setComplaints((prev) => [newComplaint, ...prev]);
    setSelectedComplaintId(newComplaint.id);
  };

  switch (currentPage) {
    case PORTAL_PAGES.LOGIN:
      return (
        <PedestrianLogin
          onLoginSuccess={handleLoginSuccess}
          onNavigate={handleNavigate}
        />
      );
    case PORTAL_PAGES.ACCESSIBILITY:
      return (
        <ContinuousAccessibility
          user={user}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      );
    case PORTAL_PAGES.REPORT:
      return (
        <ReportConcern
          user={user}
          initialLocation={reportPrefillLocation}
          existingIds={complaints.map((c) => c.id)}
          onAddComplaint={handleAddComplaint}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      );
    case PORTAL_PAGES.TRACK:
      return (
        <TrackComplaint
          user={user}
          complaints={complaints}
          initialComplaintId={selectedComplaintId}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      );
    case PORTAL_PAGES.DASHBOARD:
    default:
      return (
        <PedestrianDashboard
          user={user}
          complaints={complaints}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      );
  }
}
