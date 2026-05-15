import { useState } from 'react'

const QUICK_ACTIONS = [
  { label: '💰 Make it cheaper', request: 'Make the meal plan cheaper while keeping it nutritious' },
  { label: '💪 More protein', request: 'Increase the protein content across all meals' },
  { label: '🥗 More vegetables', request: 'Add more vegetables and plant-based ingredients to the meals' },
  { label: '🔄 Swap a meal', request: 'Swap one of the dinners for something different but equally healthy' },
  { label: '⚡ Simpler meals', request: 'Replace complex meals with simpler ones that are quicker to prepare' },
  { label: '🌏 More variety', request: 'Add more variety and different cuisines throughout the week' },
]

export default function RefinePanel({ onRefine, isLoading }) {
  const [customRequest, setCustomRequest] = useState('')
  const [lastMessage, setLastMessage] = useState(null)

  async function handleRequest(request) {
    setLastMessage(null)
    const result = await onRefine(request)
    if (result) setLastMessage(result.message)
  }

  async function handleCustomSubmit(e) {
    e.preventDefault()
    if (!customRequest.trim() || isLoading) return
    const req = customRequest.trim()
    setCustomRequest('')
    await handleRequest(req)
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
      <div>
        <h3 className="font-semibold text-gray-800 text-sm">✏️ Refine Your Plan</h3>
        <p className="text-xs text-gray-400 mt-0.5">Make quick adjustments or describe what you'd like changed</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2">
        {QUICK_ACTIONS.map(action => (
          <button
            key={action.label}
            onClick={() => handleRequest(action.request)}
            disabled={isLoading}
            className="text-left px-3 py-2.5 rounded-xl border border-gray-200 hover:border-brand-400 hover:bg-brand-50 text-xs text-gray-700 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* Custom Request */}
      <form onSubmit={handleCustomSubmit} className="flex gap-2">
        <input
          type="text"
          value={customRequest}
          onChange={e => setCustomRequest(e.target.value)}
          placeholder="e.g. swap Tuesday dinner for something cheaper..."
          disabled={isLoading}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 disabled:bg-gray-50"
        />
        <button
          type="submit"
          disabled={isLoading || !customRequest.trim()}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-300 text-white rounded-xl text-sm font-medium transition-colors whitespace-nowrap"
        >
          {isLoading ? '...' : 'Apply'}
        </button>
      </form>

      {/* Loading indicator */}
      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          Updating your meal plan...
        </div>
      )}

      {/* Last response message */}
      {lastMessage && !isLoading && (
        <div className="bg-brand-50 border border-brand-100 rounded-xl px-4 py-3 text-sm text-brand-800">
          ✅ {lastMessage}
        </div>
      )}
    </div>
  )
}
