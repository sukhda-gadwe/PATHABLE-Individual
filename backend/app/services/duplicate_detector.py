"""Duplicate complaint detection service using Haversine distance and category matching."""

from __future__ import annotations

import math
from typing import Any, Iterable, Optional

EARTH_RADIUS_METERS = 6_371_000.0
MAX_MATCH_DISTANCE_METERS = 20.0

# Modular hook for future expansion (e.g., {"BROKEN_RAMP": {"MISSING_RAMP"}}).
# Empty by default so only identical categories match unless explicitly configured.
RELATED_CATEGORIES: dict[str, set[str]] = {}


def _get_field(item: Any, *field_names: str) -> Any:
    """Safely read a field from either a mapping or an object attribute."""
    for name in field_names:
        if isinstance(item, dict):
            if name in item and item[name] is not None:
                return item[name]
        elif hasattr(item, name):
            value = getattr(item, name)
            if value is not None:
                return value
    return None


def _parse_coordinate(value: Any, min_val: float, max_val: float) -> Optional[float]:
    """Validate and convert a coordinate value to a finite float within bounds."""
    if value is None or isinstance(value, bool):
        return None
    try:
        coord = float(value)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(coord) or coord < min_val or coord > max_val:
        return None
    return coord


def _extract_coordinates(item: Any) -> Optional[tuple[float, float]]:
    """Extract validated (latitude, longitude) from a submission or issue."""
    raw_lat = _get_field(item, "latitude", "lat")
    raw_lon = _get_field(item, "longitude", "lon", "lng")

    lat = _parse_coordinate(raw_lat, -90.0, 90.0)
    lon = _parse_coordinate(raw_lon, -180.0, 180.0)
    if lat is None or lon is None:
        return None
    return lat, lon


def _normalize_category(value: Any) -> Optional[str]:
    """Normalize a category string, returning None if missing or blank."""
    if value is None:
        return None
    normalized = str(value).strip().upper()
    return normalized or None


def haversine_distance_meters(
    lat1: float,
    lon1: float,
    lat2: float,
    lon2: float,
) -> float:
    """Calculate the great-circle distance in metres between two coordinates."""
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a)))
    return EARTH_RADIUS_METERS * c


def categories_match(
    new_category: Optional[str],
    existing_category: Optional[str],
    related_categories: Optional[dict[str, set[str]]] = None,
) -> bool:
    """Return True if two complaint categories match (exact or configured related)."""
    norm_new = _normalize_category(new_category)
    norm_existing = _normalize_category(existing_category)
    if norm_new is None or norm_existing is None:
        return False

    if norm_new == norm_existing:
        return True

    mapping = related_categories if related_categories is not None else RELATED_CATEGORIES
    return norm_existing in mapping.get(norm_new, set())


def _no_match_result() -> dict[str, Any]:
    """Return the standard non-duplicate response payload."""
    return {
        "is_duplicate": False,
        "matched_issue_id": None,
        "distance_meters": None,
        "matched_category": None,
    }


def detect_duplicate(
    new_submission: Any,
    existing_issues: Iterable[Any],
    max_distance_meters: float = MAX_MATCH_DISTANCE_METERS,
) -> dict[str, Any]:
    """Check whether a new submission matches an existing consolidated issue.

    Read-only and stateless: does not modify submissions or database records. When
    ``is_duplicate`` is True, callers can associate the submission's Track ID with
    ``matched_issue_id`` while preserving the individual submission.
    """
    if new_submission is None or existing_issues is None:
        return _no_match_result()

    new_coords = _extract_coordinates(new_submission)
    new_category = _normalize_category(_get_field(new_submission, "category", "issue_category"))
    if new_coords is None or new_category is None:
        return _no_match_result()

    new_lat, new_lon = new_coords
    best_match: Optional[dict[str, Any]] = None
    best_distance: Optional[float] = None

    for issue in existing_issues:
        issue_coords = _extract_coordinates(issue)
        if issue_coords is None:
            continue

        issue_category = _normalize_category(_get_field(issue, "category", "issue_category"))
        if not categories_match(new_category, issue_category):
            continue

        issue_id = _get_field(issue, "id", "issue_id")
        if issue_id is None:
            continue

        issue_lat, issue_lon = issue_coords
        distance = haversine_distance_meters(new_lat, new_lon, issue_lat, issue_lon)

        if distance <= max_distance_meters and (best_distance is None or distance < best_distance):
            best_distance = distance
            best_match = {
                "is_duplicate": True,
                "matched_issue_id": issue_id,
                "distance_meters": round(distance, 2),
                "matched_category": issue_category,
            }

    return best_match if best_match is not None else _no_match_result()


def _run_tests() -> None:
    """Run built-in unit tests for duplicate detection."""
    base_lat, base_lon = 12.971600, 77.594600

    # 1. Same category within 20 metres (~11.1 m north: +0.0001 deg lat)
    within_result = detect_duplicate(
        {"track_id": "TRK-101", "category": "DAMAGED_FOOTPATH", "latitude": base_lat + 0.0001, "longitude": base_lon},
        [{"id": "ISS-1", "category": "DAMAGED_FOOTPATH", "latitude": base_lat, "longitude": base_lon, "track_ids": ["TRK-001"]}],
    )
    assert within_result["is_duplicate"] is True, within_result
    assert within_result["matched_issue_id"] == "ISS-1", within_result
    assert within_result["distance_meters"] is not None and within_result["distance_meters"] <= 20.0, within_result
    assert within_result["matched_category"] == "DAMAGED_FOOTPATH", within_result

    # 2. Same category beyond 20 metres (~33.4 m north: +0.0003 deg lat)
    beyond_result = detect_duplicate(
        {"track_id": "TRK-102", "category": "DAMAGED_FOOTPATH", "latitude": base_lat + 0.0003, "longitude": base_lon},
        [{"id": "ISS-1", "category": "DAMAGED_FOOTPATH", "latitude": base_lat, "longitude": base_lon}],
    )
    assert beyond_result == {
        "is_duplicate": False,
        "matched_issue_id": None,
        "distance_meters": None,
        "matched_category": None,
    }, beyond_result

    # 3. Different categories at the same location
    diff_cat_result = detect_duplicate(
        {"track_id": "TRK-103", "category": "OPEN_DRAIN", "latitude": base_lat, "longitude": base_lon},
        [{"id": "ISS-2", "category": "BLOCKED_FOOTPATH", "latitude": base_lat, "longitude": base_lon}],
    )
    assert diff_cat_result["is_duplicate"] is False, diff_cat_result
    assert diff_cat_result["matched_issue_id"] is None, diff_cat_result

    # 4. Multiple matching issues -> nearest must win
    multi_result = detect_duplicate(
        {"track_id": "TRK-104", "category": "MISSING_RAMP", "latitude": base_lat, "longitude": base_lon},
        [
            {"id": "ISS-FAR", "category": "MISSING_RAMP", "latitude": base_lat + 0.00015, "longitude": base_lon},
            {"id": "ISS-NEAR", "category": "MISSING_RAMP", "latitude": base_lat + 0.00005, "longitude": base_lon},
        ],
    )
    assert multi_result["is_duplicate"] is True, multi_result
    assert multi_result["matched_issue_id"] == "ISS-NEAR", multi_result
    assert multi_result["matched_category"] == "MISSING_RAMP", multi_result

    # 5. Missing or invalid coordinates (new submission and existing issues)
    missing_new = detect_duplicate(
        {"track_id": "TRK-105", "category": "BROKEN_RAMP", "latitude": None, "longitude": base_lon},
        [{"id": "ISS-3", "category": "BROKEN_RAMP", "latitude": base_lat, "longitude": base_lon}],
    )
    assert missing_new["is_duplicate"] is False, missing_new

    missing_existing = detect_duplicate(
        {"track_id": "TRK-106", "category": "BROKEN_RAMP", "latitude": base_lat, "longitude": base_lon},
        [
            {"id": "ISS-BAD", "category": "BROKEN_RAMP", "latitude": "invalid", "longitude": base_lon},
            {"id": "ISS-OK", "category": "BROKEN_RAMP", "latitude": base_lat + 0.00005, "longitude": base_lon},
        ],
    )
    assert missing_existing["is_duplicate"] is True, missing_existing
    assert missing_existing["matched_issue_id"] == "ISS-OK", missing_existing

    print("All duplicate_detector tests passed:")
    print("  1. Same category within 20m:", within_result)
    print("  2. Same category beyond 20m:", beyond_result)
    print("  3. Different category same location:", diff_cat_result)
    print("  4. Multiple matching issues:", multi_result)
    print("  5a. Missing new coordinates:", missing_new)
    print("  5b. Invalid existing skipped:", missing_existing)


if __name__ == "__main__":
    _run_tests()
