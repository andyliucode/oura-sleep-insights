import React from 'react'
import SleepCard from './SleepCard'

export default function WeekView({ sleepData, targetHours, loading, error }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-1/2 mb-3"></div>
            <div className="h-10 bg-gray-700 rounded w-3/4 mb-4"></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="h-12 bg-gray-700 rounded"></div>
              <div className="h-12 bg-gray-700 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="card bg-red-900/20 border border-red-800">
        <h3 className="text-red-400 font-semibold mb-2">Error Loading Sleep Data</h3>
        <p className="text-red-300 text-sm">{error}</p>
      </div>
    )
  }

  if (!sleepData || sleepData.length === 0) {
    return (
      <div className="card">
        <h3 className="text-gray-400 font-semibold mb-2">No Sleep Data</h3>
        <p className="text-gray-500 text-sm">No sleep records found for the selected period.</p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-4">Last 7 Days</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sleepData.slice(0, 7).map((day) => (
          <SleepCard key={day.id || day.day} data={day} targetHours={targetHours} />
        ))}
      </div>
    </div>
  )
}
