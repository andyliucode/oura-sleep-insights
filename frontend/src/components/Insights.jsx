import React from 'react'

const typeStyles = {
  warning: {
    bg: 'bg-red-900/30',
    border: 'border-red-800',
    icon: '!',
    iconBg: 'bg-red-600',
    title: 'text-red-300',
    message: 'text-red-200'
  },
  caution: {
    bg: 'bg-yellow-900/30',
    border: 'border-yellow-800',
    icon: '!',
    iconBg: 'bg-yellow-600',
    title: 'text-yellow-300',
    message: 'text-yellow-200'
  },
  success: {
    bg: 'bg-green-900/30',
    border: 'border-green-800',
    icon: '\u2713',
    iconBg: 'bg-green-600',
    title: 'text-green-300',
    message: 'text-green-200'
  }
}

function InsightCard({ insight }) {
  const style = typeStyles[insight.type] || typeStyles.caution

  return (
    <div className={`${style.bg} border ${style.border} rounded-lg p-4 flex gap-3`}>
      <div className={`${style.iconBg} w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm font-bold`}>
        {style.icon}
      </div>
      <div>
        <h3 className={`font-semibold ${style.title}`}>{insight.title}</h3>
        <p className={`text-sm mt-1 ${style.message}`}>{insight.message}</p>
      </div>
    </div>
  )
}

export default function Insights({ insights, loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        <h2 className="text-xl font-semibold text-white mb-4">Insights</h2>
        {[...Array(2)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-gray-700 rounded-full"></div>
              <div className="flex-1">
                <div className="h-5 bg-gray-700 rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-gray-700 rounded w-2/3"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!insights || insights.length === 0) {
    return null
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-4">Insights</h2>
      <div className="space-y-3">
        {insights.map((insight, index) => (
          <InsightCard key={index} insight={insight} />
        ))}
      </div>
    </div>
  )
}
