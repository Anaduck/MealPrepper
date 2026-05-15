import { useState } from 'react'

const MEAL_ICONS = {
  Breakfast: '🌅',
  Lunch: '☀️',
  Dinner: '🌙',
  Snack: '🍎',
}

export default function MealPlanDisplay({ mealPlan, validationResult, onReset }) {
  const [activeTab, setActiveTab] = useState('plan')
  const [expandedDay, setExpandedDay] = useState('Monday')
  const [expandedIngredient, setExpandedIngredient] = useState(null)

  return (
    <div className="space-y-4">
      {/* Summary Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Your Weekly Meal Plan</h2>
          <button
            onClick={onReset}
            className="text-sm text-brand-600 hover:text-brand-700 font-medium"
          >
            ← Start Over
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-brand-50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-brand-700">${mealPlan.weeklyEstimatedCost?.toFixed(0)}</p>
            <p className="text-xs text-brand-600 mt-0.5">Est. Weekly Cost</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-blue-700">{mealPlan.averageDailyCalories?.toFixed(0)}</p>
            <p className="text-xs text-blue-600 mt-0.5">Avg Daily Calories</p>
          </div>
        </div>
        {validationResult && (
          <div className={`mt-3 px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 ${
            validationResult.passed ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'
          }`}>
            {validationResult.passed
              ? '✅ Plan validated — meets your goals'
              : '⚠️ Plan is approximate — best effort within your constraints'}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['plan', 'shopping'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab
                ? 'bg-brand-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-400'
            }`}
          >
            {tab === 'plan' ? '📅 Meal Plan' : '🛒 Shopping List'}
          </button>
        ))}
      </div>

      {/* Meal Plan Tab */}
      {activeTab === 'plan' && (
        <div className="space-y-2">
          {mealPlan.days?.map(day => (
            <div key={day.day} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <button
                onClick={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
                className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-800">{day.day}</span>
                  <span className="text-xs text-gray-400">{day.meals?.length} meals</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">{day.dailyCalories} cal</span>
                  <span className="text-sm text-brand-600 font-medium">${day.dailyCost?.toFixed(2)}</span>
                  <span className={`text-gray-400 transition-transform duration-200 ${expandedDay === day.day ? 'rotate-180' : ''}`}>▼</span>
                </div>
              </button>
              {expandedDay === day.day && (
                <div className="px-5 pb-4 space-y-3 border-t border-gray-50">
                  {day.meals?.map((meal, i) => (
                    <div key={i} className="flex items-start gap-3 pt-3">
                      <span className="text-xl">{MEAL_ICONS[meal.type] || '🍴'}</span>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{meal.type}</span>
                        <p className="font-medium text-gray-800 text-sm">{meal.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{meal.description}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-gray-500">{meal.estimatedCalories} cal</p>
                        <p className="text-xs text-brand-600">${meal.estimatedCost?.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Shopping List Tab */}
      {activeTab === 'shopping' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-1">Weekly Shopping List</h3>
          <p className="text-xs text-gray-400 mb-4">Tap an ingredient to see cooking tips and sources</p>
          <div className="space-y-1">
            {mealPlan.shoppingList?.map((item, i) => (
              <div key={i} className="rounded-xl overflow-hidden border border-gray-50">
                <button
                  onClick={() => setExpandedIngredient(expandedIngredient === i ? null : i)}
                  className="w-full flex items-center justify-between py-2.5 px-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      className="rounded accent-brand-600"
                      onClick={e => e.stopPropagation()}
                    />
                    <div className="text-left">
                      <span className="text-sm text-gray-700">{item.item}</span>
                      {item.quantity && (
                        <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-md">
                          {item.quantity}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">~${item.estimatedCost?.toFixed(2)}</span>
                    {item.cookingTips?.length > 0 && (
                      <span className="text-xs text-brand-500">
                        {expandedIngredient === i ? '▲' : '▼'}
                      </span>
                    )}
                  </div>
                </button>

                {/* Cooking Tips */}
                {expandedIngredient === i && item.cookingTips?.length > 0 && (
                  <div className="px-4 pb-3 pt-1 bg-brand-50 border-t border-brand-100 space-y-2">
                    <p className="text-xs font-medium text-brand-700 mb-2">💡 Cooking Tips & Sources</p>
                    {item.cookingTips.map((tip, j) => (
                      <div key={j} className="text-xs text-gray-600">
                        <p className="mb-0.5">• {tip.tip}</p>
                        {tip.url && tip.source ? (
                          <a
                            href={tip.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand-600 hover:underline ml-3"
                          >
                            📖 {tip.source}
                          </a>
                        ) : tip.source ? (
                          <span className="text-gray-400 ml-3">📖 {tip.source}</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between">
            <span className="font-semibold text-gray-800">Estimated Total</span>
            <span className="font-bold text-brand-700">${mealPlan.weeklyEstimatedCost?.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  )
}
