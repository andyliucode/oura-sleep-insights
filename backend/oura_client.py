"""Oura Ring API client for fetching sleep data."""

import os
from datetime import datetime, timedelta
from pathlib import Path
import requests

# Token file path (relative to project root)
TOKEN_FILE = Path(__file__).parent.parent / "oura_pat.txt"
BASE_URL = "https://api.ouraring.com/v2/usercollection"


def get_token() -> str:
    """Read the Oura API token from file."""
    if not TOKEN_FILE.exists():
        raise FileNotFoundError(f"Token file not found: {TOKEN_FILE}")
    return TOKEN_FILE.read_text().strip()


def get_headers() -> dict:
    """Get authorization headers for API requests."""
    return {"Authorization": f"Bearer {get_token()}"}


def fetch_sleep_data(days: int = 7) -> list[dict]:
    """
    Fetch detailed sleep data from Oura API.

    Args:
        days: Number of days to fetch (default 7)

    Returns:
        List of sleep session records with timing and duration info
    """
    end_date = datetime.now().date()
    start_date = end_date - timedelta(days=days)

    url = f"{BASE_URL}/sleep"
    params = {
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat()
    }

    response = requests.get(url, headers=get_headers(), params=params)
    response.raise_for_status()

    data = response.json().get("data", [])

    # Process and simplify the data
    processed = []
    for record in data:
        # Skip non-long_sleep types (naps, etc.)
        if record.get("type") != "long_sleep":
            continue

        processed.append({
            "id": record.get("id"),
            "day": record.get("day"),
            "bedtime_start": record.get("bedtime_start"),
            "bedtime_end": record.get("bedtime_end"),
            "total_sleep_duration": record.get("total_sleep_duration"),  # seconds
            "latency": record.get("latency"),  # seconds until asleep
            "efficiency": record.get("efficiency"),  # percentage
            "deep_sleep_duration": record.get("deep_sleep_duration"),
            "rem_sleep_duration": record.get("rem_sleep_duration"),
            "light_sleep_duration": record.get("light_sleep_duration"),
            "awake_time": record.get("awake_time"),
            "average_heart_rate": record.get("average_heart_rate"),
            "lowest_heart_rate": record.get("lowest_heart_rate"),
        })

    # Sort by day descending (most recent first)
    processed.sort(key=lambda x: x["day"], reverse=True)

    return processed


def fetch_daily_sleep_scores(days: int = 7) -> list[dict]:
    """
    Fetch daily sleep scores from Oura API.

    Args:
        days: Number of days to fetch (default 7)

    Returns:
        List of daily sleep score records
    """
    end_date = datetime.now().date()
    start_date = end_date - timedelta(days=days)

    url = f"{BASE_URL}/daily_sleep"
    params = {
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat()
    }

    response = requests.get(url, headers=get_headers(), params=params)
    response.raise_for_status()

    data = response.json().get("data", [])

    # Create a mapping of day -> score
    scores = {record["day"]: record.get("score") for record in data}

    return scores


def calculate_sleep_debt(days: int = 7, target_hours: float = 8.0) -> dict:
    """
    Calculate sleep debt over a period.

    Args:
        days: Number of days to calculate over
        target_hours: Target sleep hours per night

    Returns:
        Dict with debt info: total_debt_hours, daily_breakdown, average_sleep
    """
    sleep_data = fetch_sleep_data(days)
    target_seconds = target_hours * 3600

    total_sleep = 0
    daily_breakdown = []

    for record in sleep_data:
        duration = record.get("total_sleep_duration", 0) or 0
        total_sleep += duration

        deficit = duration - target_seconds
        daily_breakdown.append({
            "day": record["day"],
            "sleep_hours": round(duration / 3600, 2),
            "target_hours": target_hours,
            "deficit_hours": round(deficit / 3600, 2)
        })

    num_days = len(sleep_data) if sleep_data else 1
    total_target = target_seconds * num_days
    total_debt_seconds = total_sleep - total_target

    return {
        "days_analyzed": num_days,
        "target_hours_per_night": target_hours,
        "total_sleep_hours": round(total_sleep / 3600, 2),
        "total_target_hours": round(total_target / 3600, 2),
        "total_debt_hours": round(total_debt_seconds / 3600, 2),  # negative = deficit
        "average_sleep_hours": round((total_sleep / num_days) / 3600, 2),
        "daily_breakdown": daily_breakdown
    }
