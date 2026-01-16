import React, { useState, useEffect, useCallback } from 'react'
import WeekView from './components/WeekView'
import SleepDebtTracker from './components/SleepDebtTracker'
import Insights from './components/Insights'

const API_BASE = '/api'

function App() {
  const [sleepData, setSleepData] = useState(null)
  const [debtData, setDebtData] = useState(null)
  const [insights, setInsights] = useState(null)
  const [targetHours, setTargetHours] = useState(8)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const [sleepRes, debtRes, insightsRes] = await Promise.all([
        fetch(`${API_BASE}/sleep?days=7`),
        fetch(`${API_BASE}/sleep-debt?days=7&target=${targetHours}`),
        fetch(`${API_BASE}/insights?days=7&target=${targetHours}`)
      ])

      if (!sleepRes.ok) {
        throw new Error(`Failed to fetch sleep data: ${sleepRes.statusText}`)
      }

      const sleep = await sleepRes.json()
      const debt = await debtRes.json()
      const insightsData = await insightsRes.json()

      setSleepData(sleep.data)
      setDebtData(debt)
      setInsights(insightsData.insights)
    } catch (err) {
      setError(err.message)
      console.error('Failed to fetch data:', err)
    } finally {
      setLoading(false)
    }
  }, [targetHours])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleTargetChange = (newTarget) => {
    setTargetHours(newTarget)
  }

  const handleRefresh = () => {
    fetchData()
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">Sleep Dashboard</h1>
            <p className="text-sm text-gray-400">Oura Ring Data</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {error && (
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-4">
            <p className="text-red-400">{error}</p>
            <p className="text-red-300 text-sm mt-1">
              Make sure the backend server is running on port 8000.
            </p>
          </div>
        )}

        {/* Top row: Sleep Debt + Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SleepDebtTracker
            debtData={debtData}
            targetHours={targetHours}
            onTargetChange={handleTargetChange}
            loading={loading}
          />
          <Insights insights={insights} loading={loading} />
        </div>

        {/* Week View */}
        <WeekView
          sleepData={sleepData}
          targetHours={targetHours}
          loading={loading}
          error={null}
        />
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 border-t border-gray-700 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center text-gray-500 text-sm">
          Data from Oura Ring API
        </div>
      </footer>
    </div>
  )
}

export default App
