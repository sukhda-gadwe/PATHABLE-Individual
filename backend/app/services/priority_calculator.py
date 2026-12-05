"""Weighted complaint priority calculation service for PATHABLE."""

from __future__ import annotations

import math
from typing import Any

HIGH_PRIORITY_THRESHOLD = 3.5
MEDIUM_PRIORITY_THRESHOLD = 2.5


def _validate_bool(value: Any, field_name: str) -> bool:
    """Validate that an input is strictly a boolean."""
    if not isinstance(value, bool):
        raise ValueError(f"{field_name} must be a boolean (True or False).")
    return value


def _validate_rating(value: Any, field_name: str) -> int:
    """Validate that an input is an integer between 1 and 5 inclusive."""
    if isinstance(value, bool) or not isinstance(value, int) or value < 1 or value > 5:
        raise ValueError(f"{field_name} must be an integer between 1 and 5.")
    return value


def _normalize_alternative(alternative_available: bool) -> int:
    """Map alternative availability to A (available=1, unavailable=5)."""
    return 1 if _validate_bool(alternative_available, "alternative_available") else 5


def _normalize_duration(duration_days: int | float) -> int:
    """Map complaint duration in days to D (1-5)."""
    if isinstance(duration_days, bool) or not isinstance(duration_days, (int, float)):
        raise ValueError("duration_days must be a non-negative number.")
    if not math.isfinite(duration_days) or duration_days < 0:
        raise ValueError("duration_days must be a finite non-negative number.")

    if duration_days <= 1:
        return 1
    if duration_days <= 3:
        return 2
    if duration_days <= 7:
        return 3
    if duration_days <= 14:
        return 4
    return 5


def _normalize_report_count(report_count: int) -> int:
    """Map consolidated report count to N (1-5)."""
    if isinstance(report_count, bool) or not isinstance(report_count, int) or report_count < 1:
        raise ValueError("report_count must be an integer greater than or equal to 1.")

    if report_count == 1:
        return 1
    if report_count <= 3:
        return 2
    if report_count <= 6:
        return 3
    if report_count <= 10:
        return 4
    return 5


def _determine_priority_level(priority_score: float) -> str:
    """Classify numeric priority score into HIGH, MEDIUM, or LOW."""
    if priority_score >= HIGH_PRIORITY_THRESHOLD:
        return "HIGH"
    if priority_score >= MEDIUM_PRIORITY_THRESHOLD:
        return "MEDIUM"
    return "LOW"


def calculate_priority(
    alternative_available: bool,
    severity: int,
    route_importance: int,
    duration_days: int | float,
    report_count: int,
) -> dict[str, Any]:
    """Calculate weighted complaint priority using P = 0.10A + 0.15S + 0.20R + 0.25D + 0.30N.

    Stateless and database-independent. Severity and route_importance are validated and used
    directly without regeneration, while duration_days and report_count are normalized from
    their current values.
    """
    a_score = _normalize_alternative(alternative_available)
    s_score = _validate_rating(severity, "severity")
    r_score = _validate_rating(route_importance, "route_importance")
    d_score = _normalize_duration(duration_days)
    n_score = _normalize_report_count(report_count)

    # Compute in integer hundredths first to avoid binary floating-point rounding drift.
    weighted_hundredths = (
        10 * a_score
        + 15 * s_score
        + 20 * r_score
        + 25 * d_score
        + 30 * n_score
    )
    priority_score = round(weighted_hundredths / 100.0, 2)
    priority_level = _determine_priority_level(priority_score)

    return {
        "priority_score": priority_score,
        "priority_level": priority_level,
        "normalized_inputs": {
            "A": a_score,
            "S": s_score,
            "R": r_score,
            "D": d_score,
            "N": n_score,
        },
    }


def _expect_value_error(fn: Any, *args: Any) -> None:
    """Assert that calling fn(*args) raises ValueError."""
    try:
        fn(*args)
    except ValueError:
        return
    raise AssertionError(f"Expected ValueError for args={args!r}, but call succeeded.")


def _run_tests() -> None:
    """Run built-in unit tests for priority calculation, boundaries, and invalid inputs."""
    # 1. Minimum possible score: A=1, S=1, R=1, D=1, N=1 -> 1.0 (LOW)
    low_res = calculate_priority(True, 1, 1, 0, 1)
    assert low_res == {
        "priority_score": 1.0,
        "priority_level": "LOW",
        "normalized_inputs": {"A": 1, "S": 1, "R": 1, "D": 1, "N": 1},
    }, low_res

    # 2. Maximum possible score: A=5, S=5, R=5, D=5, N=5 -> 5.0 (HIGH)
    high_res = calculate_priority(False, 5, 5, 15, 11)
    assert high_res == {
        "priority_score": 5.0,
        "priority_level": "HIGH",
        "normalized_inputs": {"A": 5, "S": 5, "R": 5, "D": 5, "N": 5},
    }, high_res

    # 3. Priority band boundaries: 2.45 (LOW), 2.50 (MEDIUM), 3.45 (MEDIUM), 3.50 (HIGH)
    # 0.10*1 + 0.15*2 + 0.20*3 + 0.25*3 + 0.30*2 = 0.10 + 0.30 + 0.60 + 0.75 + 0.60 = 2.35 (LOW)
    below_med = calculate_priority(True, 2, 3, 4, 2)
    assert below_med["priority_score"] == 2.35 and below_med["priority_level"] == "LOW", below_med

    # 0.10*1 + 0.15*2 + 0.20*3 + 0.25*2 + 0.30*3 = 0.10 + 0.30 + 0.60 + 0.50 + 0.90 = 2.40 (LOW)
    # 0.10*1 + 0.15*4 + 0.20*3 + 0.25*2 + 0.30*2 = 0.10 + 0.60 + 0.60 + 0.50 + 0.60 = 2.40 (LOW)
    # 0.10*5 + 0.15*2 + 0.20*2 + 0.25*4 + 0.30*1 = 0.50 + 0.30 + 0.40 + 1.00 + 0.30 = 2.50 (MEDIUM exact)
    exact_med = calculate_priority(False, 2, 2, 8, 1)
    assert exact_med["priority_score"] == 2.5 and exact_med["priority_level"] == "MEDIUM", exact_med

    # 0.10*1 + 0.15*2 + 0.20*3 + 0.25*4 + 0.30*5 = 0.10 + 0.30 + 0.60 + 1.00 + 1.50 = 3.50 (HIGH exact)
    exact_high = calculate_priority(True, 2, 3, 14, 11)
    assert exact_high["priority_score"] == 3.5 and exact_high["priority_level"] == "HIGH", exact_high

    # 0.10*5 + 0.15*3 + 0.20*4 + 0.25*2 + 0.30*4 = 0.50 + 0.45 + 0.80 + 0.50 + 1.20 = 3.45 (MEDIUM upper)
    upper_med = calculate_priority(False, 3, 4, 3, 10)
    assert upper_med["priority_score"] == 3.45 and upper_med["priority_level"] == "MEDIUM", upper_med

    # 4. Duration and report_count bucket boundaries
    duration_cases = [(0, 1), (1, 1), (2, 2), (3, 2), (4, 3), (7, 3), (8, 4), (14, 4), (15, 5)]
    for days, expected_d in duration_cases:
        res = calculate_priority(True, 3, 3, days, 1)
        assert res["normalized_inputs"]["D"] == expected_d, (days, res)

    report_cases = [(1, 1), (2, 2), (3, 2), (4, 3), (6, 3), (7, 4), (10, 4), (11, 5)]
    for count, expected_n in report_cases:
        res = calculate_priority(True, 3, 3, 0, count)
        assert res["normalized_inputs"]["N"] == expected_n, (count, res)

    # 5. Determinism & recalculation: S and R stay unchanged when D and N update
    first = calculate_priority(False, 4, 2, 1, 1)
    updated = calculate_priority(False, 4, 2, 10, 5)
    assert first["normalized_inputs"]["S"] == updated["normalized_inputs"]["S"] == 4
    assert first["normalized_inputs"]["R"] == updated["normalized_inputs"]["R"] == 2
    assert updated["priority_score"] > first["priority_score"]

    # 6. Invalid inputs
    _expect_value_error(calculate_priority, "yes", 3, 3, 1, 1)
    _expect_value_error(calculate_priority, 1, 3, 3, 1, 1)
    _expect_value_error(calculate_priority, True, 0, 3, 1, 1)
    _expect_value_error(calculate_priority, True, 6, 3, 1, 1)
    _expect_value_error(calculate_priority, True, True, 3, 1, 1)
    _expect_value_error(calculate_priority, True, 3, 0, 1, 1)
    _expect_value_error(calculate_priority, True, 3, 6, 1, 1)
    _expect_value_error(calculate_priority, True, 3, 3.5, 1, 1)
    _expect_value_error(calculate_priority, True, 3, 3, -1, 1)
    _expect_value_error(calculate_priority, True, 3, 3, float("nan"), 1)
    _expect_value_error(calculate_priority, True, 3, 3, False, 1)
    _expect_value_error(calculate_priority, True, 3, 3, 1, 0)
    _expect_value_error(calculate_priority, True, 3, 3, 1, -2)
    _expect_value_error(calculate_priority, True, 3, 3, 1, 2.5)
    _expect_value_error(calculate_priority, True, 3, 3, 1, True)

    print("All priority_calculator tests passed:")
    print("  1. Minimum (LOW):", low_res)
    print("  2. Exact 2.50 (MEDIUM):", exact_med)
    print("  3. Upper 3.45 (MEDIUM):", upper_med)
    print("  4. Exact 3.50 (HIGH):", exact_high)
    print("  5. Maximum (HIGH):", high_res)
    print("  6. Recalculation with updated D/N:", updated)


if __name__ == "__main__":
    _run_tests()
