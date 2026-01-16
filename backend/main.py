"""FastAPI backend for Oura Sleep Dashboard."""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import requests

from oura_client import fetch_sleep_data, fetch_daily_sleep_scores, calculate_sleep_debt

app = FastAPI(title="Oura Sleep Dashboard API")

# Enable CORS for local frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/sleep")
async def get_sleep_data(days: int = Query(default=7, ge=1, le=30)):
    """
    Get detailed sleep data for the specified number of days.

    Returns timing info: bedtime, wake time, duration, latency, etc.
    """
    try:
        sleep_data = fetch_sleep_data(days)
        scores = fetch_daily_sleep_scores(days)

        # Merge scores into sleep data
        for record in sleep_data:
            record["score"] = scores.get(record["day"])

        return {"data": sleep_data, "count": len(sleep_data)}
    except FileNotFoundError as e:
        raise HTTPException(status_code=500, detail=f"Configuration error: {e}")
    except requests.RequestException as e:
        raise HTTPException(status_code=502, detail=f"Oura API error: {e}")


@app.get("/api/sleep-debt")
async def get_sleep_debt(
    days: int = Query(default=7, ge=1, le=30),
    target: float = Query(default=8.0, ge=4.0, le=12.0)
):
    """
    Calculate sleep debt over the specified period.

    Args:
        days: Number of days to analyze (1-30)
        target: Target sleep hours per night (4-12)

    Returns:
        Sleep debt summary with daily breakdown
    """
    try:
        debt_info = calculate_sleep_debt(days, target)
        return debt_info
    except FileNotFoundError as e:
        raise HTTPException(status_code=500, detail=f"Configuration error: {e}")
    except requests.RequestException as e:
        raise HTTPException(status_code=502, detail=f"Oura API error: {e}")


@app.get("/api/insights")
async def get_insights(
    days: int = Query(default=7, ge=1, le=30),
    target: float = Query(default=8.0, ge=4.0, le=12.0)
):
    """
    Generate actionable sleep insights based on recent data.
    """
    try:
        sleep_data = fetch_sleep_data(days)
        debt_info = calculate_sleep_debt(days, target)

        insights = []

        # Check sleep debt
        debt_hours = debt_info["total_debt_hours"]
        if debt_hours < -3:
            insights.append({
                "type": "warning",
                "title": "Significant Sleep Debt",
                "message": f"You're {abs(debt_hours):.1f} hours behind on sleep this week. Consider going to bed 30-60 minutes earlier tonight.",
                "priority": 1
            })
        elif debt_hours < -1:
            insights.append({
                "type": "caution",
                "title": "Mild Sleep Debt",
                "message": f"You're {abs(debt_hours):.1f} hours behind. Try to get an extra 20-30 minutes tonight.",
                "priority": 2
            })
        elif debt_hours > 2:
            insights.append({
                "type": "success",
                "title": "Sleep Surplus",
                "message": f"You're {debt_hours:.1f} hours ahead on sleep. Keep up the good work!",
                "priority": 3
            })

        # Check average sleep
        avg_sleep = debt_info["average_sleep_hours"]
        if avg_sleep < 6:
            insights.append({
                "type": "warning",
                "title": "Low Average Sleep",
                "message": f"You're averaging only {avg_sleep:.1f} hours per night. This can impact cognitive function and health.",
                "priority": 1
            })

        # Check for late bedtimes
        late_nights = 0
        for record in sleep_data:
            bedtime = record.get("bedtime_start", "")
            if bedtime:
                hour = int(bedtime[11:13])
                if hour >= 0 and hour < 6:  # After midnight
                    late_nights += 1
                elif hour >= 23:  # Late evening
                    late_nights += 1

        if late_nights >= 3:
            insights.append({
                "type": "caution",
                "title": "Inconsistent Bedtime",
                "message": f"You had {late_nights} late nights this week. Consistent bedtimes improve sleep quality.",
                "priority": 2
            })

        # Check efficiency
        efficiencies = [r.get("efficiency", 0) for r in sleep_data if r.get("efficiency")]
        if efficiencies:
            avg_efficiency = sum(efficiencies) / len(efficiencies)
            if avg_efficiency < 80:
                insights.append({
                    "type": "caution",
                    "title": "Low Sleep Efficiency",
                    "message": f"Your average sleep efficiency is {avg_efficiency:.0f}%. Consider limiting screen time before bed.",
                    "priority": 2
                })

        # Sort by priority
        insights.sort(key=lambda x: x["priority"])

        # Default insight if nothing else
        if not insights:
            insights.append({
                "type": "success",
                "title": "Sleep On Track",
                "message": "Your sleep patterns look healthy. Keep maintaining your routine!",
                "priority": 3
            })

        return {"insights": insights}
    except FileNotFoundError as e:
        raise HTTPException(status_code=500, detail=f"Configuration error: {e}")
    except requests.RequestException as e:
        raise HTTPException(status_code=502, detail=f"Oura API error: {e}")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok"}
