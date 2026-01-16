import React from 'react'

export default function SleepDebtTracker({ debtData, targetHours, onTargetChange, loading }) {
  if (loading) {
    return (
      <div className="card animate-pulse">
        <div className="h-6 bg-gray-700 rounded w-1/3 mb-4"></div>
        <div className="h-16 bg-gray-700 rounded w-1/2 mb-4"></div>
        <div className="h-4 bg-gray-700 rounded w-2/3"></div>
      </div>
    )
  }

  if (!debtData) {
    return null
  }

  const { total_debt_hours, average_sleep_hours, days_analyzed } = debtData
  const isAhead = total_debt_hours >= 0
  const absDebt = Math.abs(total_debt_hours)

  return (
    <div className="card">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-semibold text-white">Sleep Debt</h2>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-400">Target:</label>
          <select
            value={targetHours}
            onChange={(e) => onTargetChange(parseFloat(e.target.value))}
            className="bg-gray-700 text-white text-sm rounded px-2 py-1 border border-gray-600 focus:outline-none focus:border-blue-500"
          >
            <option value="7">7h</option>
            <option value="7.5">7.5h</option>
            <option value="8">8h</option>
            <option value="8.5">8.5h</option>
            <option value="9">9h</option>
          </select>
        </div>
      </div>

      {/* Main debt display */}
      <div className={`text-4xl font-bold mb-2 ${isAhead ? 'text-green-400' : 'text-red-400'}`}>
        {isAhead ? '+' : '-'}{absDebt.toFixed(1)}h
      </div>
      <p className={`text-sm mb-4 ${isAhead ? 'text-green-300' : 'text-red-300'}`}>
        {isAhead
          ? `You're ${absDebt.toFixed(1)} hours ahead this week`
          : `You're ${absDebt.toFixed(1)} hours behind this week`
        }
      </p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-700">
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide">Avg Sleep</p>
          <p className="text-xl font-semibold text-white">{average_sleep_hours.toFixed(1)}h</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide">Days Tracked</p>
          <p className="text-xl font-semibold text-white">{days_analyzed}</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Weekly Progress</span>
          <span>{debtData.total_sleep_hours.toFixed(1)}h / {debtData.total_target_hours.toFixed(1)}h</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${isAhead ? 'bg-green-500' : 'bg-red-500'}`}
            style={{
              width: `${Math.min(100, (debtData.total_sleep_hours / debtData.total_target_hours) * 100)}%`
            }}
          ></div>
        </div>
      </div>
    </div>
  )
}
