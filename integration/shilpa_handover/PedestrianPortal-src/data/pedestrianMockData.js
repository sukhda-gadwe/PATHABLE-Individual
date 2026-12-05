/**
 * Mock data and static configuration for the PATHABLE Pedestrian Portal.
 * All records here are local placeholders for Stage 2 frontend prototyping
 * and do not represent live backend data or real route calculations.
 */

export const PORTAL_PAGES = {
  LOGIN: 'login',
  DASHBOARD: 'dashboard',
  ACCESSIBILITY: 'accessibility',
  REPORT: 'report',
  TRACK: 'track',
};

export const MOBILITY_PROFILES = [
  { id: 'wheelchair', label: 'Wheelchair / Mobility Aid', description: 'Prioritizes curb ramps, smooth surfaces, and step-free paths' },
  { id: 'visual', label: 'Low Vision / Tactile Guidance', description: 'Prioritizes tactile paving, audio signals, and good lighting' },
  { id: 'stroller', label: 'Step-Free / Stroller', description: 'Avoids stairs and narrow sidewalk bottlenecks' },
  { id: 'general', label: 'General Pedestrian', description: 'Standard sidewalk continuity and crossing safety check' },
];

export const SAMPLE_LOCATIONS = [
  'Central Transit Hub',
  'City General Hospital',
  'Civic Library Plaza',
  'Metro North Station',
  'Riverside Community Park',
];

export const MOCK_ROUTES = [
  {
    id: 'route-hub-hospital',
    origin: 'Central Transit Hub',
    destination: 'City General Hospital',
    distanceText: '1.4 km',
    estimatedMinutes: 18,
    overallStatus: 'accessible',
    overallLabel: 'Continuously Accessible',
    accessibilityScore: 92,
    summary:
      'Step-free corridor with continuous sidewalks, curb ramps at all 5 crossings, and audible pedestrian signals along Civic Ave.',
    segments: [
      {
        id: 'seg-1',
        name: 'Transit Concourse Exit to Civic Ave',
        distance: '320 m',
        status: 'accessible',
        surface: 'Smooth concrete',
        curbCut: 'Flush ramp with tactile warning',
        slope: '2.1% (Gentle)',
        lighting: 'Well lit',
        note: 'Wide 2.8m clear pedestrian path.',
      },
      {
        id: 'seg-2',
        name: 'Civic Ave & 4th St Crossing',
        distance: '480 m',
        status: 'accessible',
        surface: 'Paved crosswalk',
        curbCut: 'Dual curb ramps on both corners',
        slope: '1.5% (Flat)',
        lighting: 'Well lit',
        note: 'Audible countdown signal active.',
      },
      {
        id: 'seg-3',
        name: 'Medical District Walkway',
        distance: '600 m',
        status: 'caution',
        surface: 'Interlocking pavers (minor unevenness)',
        curbCut: 'Standard ramp',
        slope: '4.2% (Moderate incline)',
        lighting: 'Moderate street lighting',
        note: 'Temporary utility barrier narrows path to 1.4m near Gate B.',
      },
    ],
  },
  {
    id: 'route-library-metro',
    origin: 'Civic Library Plaza',
    destination: 'Metro North Station',
    distanceText: '1.1 km',
    estimatedMinutes: 16,
    overallStatus: 'caution',
    overallLabel: 'Partially Accessible (Caution)',
    accessibilityScore: 71,
    summary:
      'Mostly step-free, but includes one steep curb section on Oak St and faded tactile strips near the north underpass.',
    segments: [
      {
        id: 'seg-4',
        name: 'Library Forecourt to Oak St',
        distance: '350 m',
        status: 'accessible',
        surface: 'Smooth asphalt',
        curbCut: 'Flush apron',
        slope: '1.8% (Gentle)',
        lighting: 'Well lit',
        note: 'Tactile guidance tiles present along plaza edge.',
      },
      {
        id: 'seg-5',
        name: 'Oak St Midblock & Underpass',
        distance: '430 m',
        status: 'caution',
        surface: 'Cracked concrete slabs',
        curbCut: 'Missing tactile domes on west side',
        slope: '6.5% (Steep ramp)',
        lighting: 'Dim underpass lighting',
        note: 'Assistance recommended for manual wheelchairs on wet days.',
      },
      {
        id: 'seg-6',
        name: 'Metro North Plaza Approach',
        distance: '320 m',
        status: 'accessible',
        surface: 'Textured stone tiles',
        curbCut: 'Level boarding access',
        slope: '1.0% (Flat)',
        lighting: 'Bright overhead LEDs',
        note: 'Elevator access available at North Entrance.',
      },
    ],
  },
  {
    id: 'route-park-hub',
    origin: 'Riverside Community Park',
    destination: 'Central Transit Hub',
    distanceText: '1.9 km',
    estimatedMinutes: 25,
    overallStatus: 'barrier',
    overallLabel: 'Accessibility Barrier Reported',
    accessibilityScore: 48,
    summary:
      'Active sidewalk closure near Riverfront Bridge requires detour; unrampped curb reported at Pine St junction.',
    segments: [
      {
        id: 'seg-7',
        name: 'Park East Trail',
        distance: '650 m',
        status: 'accessible',
        surface: 'Compacted resin path',
        curbCut: 'Level entry',
        slope: '2.0% (Gentle)',
        lighting: 'Daylight / low evening lighting',
        note: 'Benches available every 150m.',
      },
      {
        id: 'seg-8',
        name: 'Riverfront Bridge Footpath',
        distance: '550 m',
        status: 'barrier',
        surface: 'Blocked by construction fencing',
        curbCut: 'No temporary ramp installed',
        slope: 'N/A',
        lighting: 'Temporary work lights',
        note: 'Pedestrians diverted via narrow shoulder; barrier reported under PATH-2026-1042.',
      },
      {
        id: 'seg-9',
        name: 'Pine St to Central Hub',
        distance: '700 m',
        status: 'caution',
        surface: 'Standard concrete',
        curbCut: 'High lip (4cm) at south corner',
        slope: '3.5% (Moderate)',
        lighting: 'Well lit',
        note: 'Crosswalk timing is 18 seconds.',
      },
    ],
  },
];

export const ISSUE_CATEGORIES = [
  'Missing or Damaged Curb Ramp',
  'Blocked Sidewalk / Construction Obstruction',
  'Broken Tactile Paving',
  'Non-Working Audible / Pedestrian Signal',
  'Uneven Pavement / Trip Hazard',
  'Inadequate Street Lighting',
  'Steep or Unsafe Slope',
  'Other Accessibility Concern',
];

export const SEVERITY_LEVELS = [
  { id: 'low', label: 'Low — Minor inconvenience' },
  { id: 'medium', label: 'Medium — Difficult to navigate' },
  { id: 'high', label: 'High — Complete barrier / safety hazard' },
];

export const ACCESSIBILITY_IMPACTS = [
  'Wheelchair / Scooter users',
  'Blind / Low-vision pedestrians',
  'Seniors / Limited mobility',
  'Strollers / Caregivers',
  'All pedestrians',
];

export const COMPLAINT_STAGES = [
  'Submitted',
  'Under Review',
  'Assigned to Field Team',
  'Resolved',
];

export const INITIAL_COMPLAINTS = [
  {
    id: 'PATH-2026-1042',
    title: 'Blocked footpath without temporary ramp',
    category: 'Blocked Sidewalk / Construction Obstruction',
    severity: 'high',
    location: 'Riverfront Bridge East Footpath, near Pine St',
    description:
      'Construction fencing blocks the entire accessible sidewalk with no temporary ramp or tactile detour signage.',
    impacts: ['Wheelchair / Scooter users', 'Blind / Low-vision pedestrians'],
    status: 'Assigned to Field Team',
    submittedAt: '2026-12-02 09:15',
    updatedAt: '2026-12-04 14:30',
    assignedUnit: 'Municipal Accessibility & Streets Unit',
    attachmentName: 'riverfront-closure.jpg',
    timeline: [
      {
        stage: 'Submitted',
        date: '2026-12-02 09:15',
        note: 'Report logged via Pedestrian Portal.',
      },
      {
        stage: 'Under Review',
        date: '2026-12-02 15:40',
        note: 'Verified high-priority barrier along transit corridor.',
      },
      {
        stage: 'Assigned to Field Team',
        date: '2026-12-04 14:30',
        note: 'Contractor notified to install ADA-compliant temporary ramp within 48 hours.',
      },
    ],
  },
  {
    id: 'PATH-2026-1038',
    title: 'Audible crossing signal mute on north corner',
    category: 'Non-Working Audible / Pedestrian Signal',
    severity: 'high',
    location: 'Civic Ave & 6th St Intersection (Northbound)',
    description:
      'Pushbutton vibrates weakly and produces no audio cue during the walk phase.',
    impacts: ['Blind / Low-vision pedestrians'],
    status: 'Under Review',
    submittedAt: '2026-12-03 17:05',
    updatedAt: '2026-12-04 10:10',
    assignedUnit: 'Traffic Signal Maintenance',
    attachmentName: '',
    timeline: [
      {
        stage: 'Submitted',
        date: '2026-12-03 17:05',
        note: 'Report submitted by pedestrian user.',
      },
      {
        stage: 'Under Review',
        date: '2026-12-04 10:10',
        note: 'Queued for signal technician inspection.',
      },
    ],
  },
  {
    id: 'PATH-2026-1019',
    title: 'Cracked curb ramp lip repaired',
    category: 'Missing or Damaged Curb Ramp',
    severity: 'medium',
    location: 'Civic Library Plaza — West Entrance',
    description:
      'Concrete edge at the bottom of the curb ramp had chipped, creating a 3cm vertical lip.',
    impacts: ['Wheelchair / Scooter users', 'Strollers / Caregivers'],
    status: 'Resolved',
    submittedAt: '2026-11-24 11:20',
    updatedAt: '2026-11-30 16:45',
    assignedUnit: 'Public Works — Sidewalk Crew B',
    attachmentName: 'library-curb.png',
    timeline: [
      {
        stage: 'Submitted',
        date: '2026-11-24 11:20',
        note: 'Report logged via Pedestrian Portal.',
      },
      {
        stage: 'Under Review',
        date: '2026-11-25 09:00',
        note: 'Inspection scheduled.',
      },
      {
        stage: 'Assigned to Field Team',
        date: '2026-11-27 08:30',
        note: 'Crew dispatched for ramp resurfacing.',
      },
      {
        stage: 'Resolved',
        date: '2026-11-30 16:45',
        note: 'Flush concrete apron poured and tactile warning strip replaced.',
      },
    ],
  },
];

export const PEDESTRIAN_NOTICES = [
  {
    id: 'notice-1',
    level: 'warning',
    title: 'Riverfront Bridge Footpath Detour',
    detail: 'Temporary sidewalk narrowing active through Dec 12. Step-free detour available via Civic Ave.',
  },
  {
    id: 'notice-2',
    level: 'info',
    title: 'Metro North Elevator Maintenance Complete',
    detail: 'North Entrance street-to-concourse elevator is back in full service.',
  },
];

/**
 * Finds a matching mock route or builds a clearly labeled simulated preview
 * for custom user-entered origin and destination pairs.
 */
export function lookupMockRoute(origin, destination, profileId) {
  const cleanOrigin = origin.trim();
  const cleanDest = destination.trim();

  const exactMatch = MOCK_ROUTES.find(
    (r) =>
      r.origin.toLowerCase() === cleanOrigin.toLowerCase() &&
      r.destination.toLowerCase() === cleanDest.toLowerCase()
  );

  if (exactMatch) {
    return { ...exactMatch, selectedProfile: profileId, isCustomSimulation: false };
  }

  return {
    id: `mock-custom-${Date.now()}`,
    origin: cleanOrigin,
    destination: cleanDest,
    selectedProfile: profileId,
    isCustomSimulation: true,
    distanceText: '1.3 km (mock estimate)',
    estimatedMinutes: 17,
    overallStatus: 'caution',
    overallLabel: 'Simulated Mock Preview (Caution)',
    accessibilityScore: 78,
    summary: `Mock accessibility preview from "${cleanOrigin}" to "${cleanDest}". Live OSM/Leaflet routing is not connected yet.`,
    segments: [
      {
        id: 'mock-seg-1',
        name: `Departure corridor near ${cleanOrigin}`,
        distance: '450 m',
        status: 'accessible',
        surface: 'Concrete sidewalk (sample data)',
        curbCut: 'Curb ramps present',
        slope: '2.0% (Gentle)',
        lighting: 'Standard street lighting',
        note: 'Sample accessible segment generated for UI preview.',
      },
      {
        id: 'mock-seg-2',
        name: 'Mid-route pedestrian crossing',
        distance: '400 m',
        status: 'caution',
        surface: 'Paved crosswalk (sample data)',
        curbCut: 'Moderate lip on east apron',
        slope: '4.0% (Moderate)',
        lighting: 'Moderate lighting',
        note: 'Placeholder caution segment — real barrier data requires backend integration.',
      },
      {
        id: 'mock-seg-3',
        name: `Arrival approach to ${cleanDest}`,
        distance: '450 m',
        status: 'accessible',
        surface: 'Smooth paving',
        curbCut: 'Flush ramp',
        slope: '1.5% (Flat)',
        lighting: 'Well lit',
        note: 'Sample arrival segment.',
      },
    ],
  };
}
