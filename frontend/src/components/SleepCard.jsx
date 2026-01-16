import React from 'react'

function formatTime(isoString) {
  if (!isoString) return '--:--'
  const date = new Date(isoString)
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

function formatDuration(seconds) {
  if (!seconds) return '--h --m'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}h ${minutes}m`
}

function formatDay(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString + 'T00:00:00')
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  })
}

function getScoreColor(score) {
  if (!score) return 'gray'
  if (score >= 85) return 'good'
  if (score >= 70) return 'okay'
  return 'poor'
}

function getDurationColor(seconds, targetHours = 8) {
  if (!seconds) return 'gray'
  const hours = seconds / 3600
  if (hours >= targetHours) return 'good'
  if (hours >= targetHours - 1) return 'okay'
  return 'poor'
}

export default function SleepCard({ data, targetHours = 8 }) {
  const {
    day,
    bedtime_start,
    bedtime_end,
    total_sleep_duration,
    latency,
    score,
    efficiency
  } = data

  // Calculate fall asleep time (bedtime + latency)
  let fallAsleepTime = null
  if (bedtime_start && latency) {
    const bedtime = new Date(bedtime_start)
    fallAsleepTime = new Date(bedtime.getTime() + latency * 1000)
  }

  const scoreColorClass = getScoreColor(score)
  const durationColorClass = getDurationColor(total_sleep_duration, targetHours)

  return (
    <div className="card">
      {/* Header: Day and Score */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-semibold text-white">{formatDay(day)}</h3>
          <p className="text-sm text-gray-400">{day}</p>
        </div>
        {score && (
          <div className={`badge badge-${scoreColorClass}`}>
            {score} score
          </div>
        )}
      </div>

      {/* Sleep Duration - Main Focus */}
      <div className={`text-3xl font-bold mb-4 text-${durationColorClass === 'good' ? 'green' : durationColorClass === 'okay' ? 'yellow' : 'red'}-400`}>
        {formatDuration(total_sleep_duration)}
      </div>

      {/* Time Details */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide">Bedtime</p>
          <p className="text-gray-200 font-medium">{formatTime(bedtime_start)}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide">Fell Asleep</p>
          <p className="text-gray-200 font-medium">
            {fallAsleepTime ? formatTime(fallAsleepTime.toISOString()) : formatTime(bedtime_start)}
          </p>
        </div>
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide">Woke Up</p>
          <p className="text-gray-200 font-medium">{formatTime(bedtime_end)}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide">Efficiency</p>
          <p className="text-gray-200 font-medium">{efficiency ? `${efficiency}%` : '--'}</p>
        </div>
      </div>

      {/* Latency indicator if significant */}
      {latency && latency > 1200 && (
        <div className="mt-3 text-xs text-yellow-500">
          Took {Math.round(latency / 60)} min to fall asleep
        </div>
      )}
    </div>
  )
}
