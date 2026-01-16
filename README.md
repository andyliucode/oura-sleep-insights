# Sleep Dashboard

A webapp to visualize Oura Ring sleep data with focus on actionable insights.

## Project Structure

```
oura-data-ui/
├── backend/
│   ├── main.py              # FastAPI with 3 endpoints
│   ├── oura_client.py       # Oura API client
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main app with data fetching
│   │   └── components/
│   │       ├── SleepCard.jsx        # Individual day card
│   │       ├── WeekView.jsx         # 7-day grid view
│   │       ├── SleepDebtTracker.jsx # Debt summary + target selector
│   │       └── Insights.jsx         # Actionable recommendations
│   ├── package.json
│   └── (config files)
├── oura_pat.txt             # Your Oura API token (not committed)
└── run.sh                   # Startup script
```

## Features

- **7-day view**: Shows bedtime, fall asleep time, wake time, duration, and score for each night
- **Sleep debt tracker**: Running tally vs your target (configurable dropdown, default 8h)
- **Insights**: Actionable recommendations based on patterns (late nights, low efficiency, etc.)
- **Dark mode**: Easy on the eyes for bedtime viewing
- **Mobile responsive**: Works on phone and desktop

## Prerequisites

### System Dependencies

**Ubuntu/Debian:**
```bash
# Python 3 and uv (package manager)
curl -LsSf https://astral.sh/uv/install.sh | sh

# Node.js and npm
sudo apt install nodejs npm
```

**macOS:**
```bash
# Using Homebrew
brew install python node uv
```

### Oura API Token

You need a Personal Access Token from Oura:
1. Go to https://cloud.ouraring.com/personal-access-tokens
2. Create a new token
3. Save it to `oura_pat.txt` in this directory

### Summary

| Dependency | Purpose | Install |
|------------|---------|---------|
| Python 3.8+ | Backend runtime | Usually pre-installed |
| uv | Python package manager | `curl -LsSf https://astral.sh/uv/install.sh \| sh` |
| Node.js 18+ | Frontend runtime | `sudo apt install nodejs npm` |
| npm | JS package manager | Comes with Node.js |

## Setup

1. Make sure your Oura API token is in `oura_pat.txt` in the project root.

2. Run the startup script:

```bash
./run.sh
```

This will:
- Create a Python virtual environment with uv and install dependencies
- Install npm dependencies
- Start both backend (port 8000) and frontend (port 5173)

3. Open http://localhost:5173 in your browser.

## Manual Startup

If you prefer to run the servers separately:

```bash
# Terminal 1 - Backend
cd backend
uv venv
uv pip install -r requirements.txt
uv run uvicorn main:app --port 8000 --reload

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/sleep?days=7` | Detailed sleep data (times, duration, scores) |
| `GET /api/sleep-debt?days=7&target=8` | Sleep debt calculation |
| `GET /api/insights?days=7&target=8` | Actionable insights |

