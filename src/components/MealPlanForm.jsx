import { useState } from 'react'

const defaultForm = {
  weightGoal: 'lose',
  currentWeight: '',
  targetWeight: '',
  weeklyBudget: '',
  mealsPerDay: '3',
  dietaryRestrictions: '',
  timelineUnit: 'no-timeline',
  timelineValue: '',
  // Preference sliders (0 = less, 50 = neutral, 100 = more)
  preferences: {
    sugar: 50,
    asian: 50,
    spicy: 50,
    protein: 50,
    vegetarian: 50,
  },
}

const SLIDERS = [
  { key: 'sugar',       leftLabel: 'Less Sugary',     rightLabel: 'More Sugary' },
  { key: 'asian',       leftLabel: 'Less Asian Food',  rightLabel: 'More Asian Food' },
  { key: 'spicy',       leftLabel: 'Less Spicy',       rightLabel: 'More Spicy' },
  { key: 'protein',     leftLabel: 'Less Protein',     rightLabel: 'More Protein' },
  { key: 'vegetarian',  leftLabel: 'More Meat',        rightLabel: 'More Vegetarian' },
]

const TIMELINE_UNITS = [
  { value: 'no-timeline', label: 'No specific timeline' },
  { value: 'weeks',  label: 'Weeks' },
  { value: 'months', label: 'Months' },
  { value: 'years',  label: 'Years' },
]

export default function MealPlanForm({ onSubmit, isLoading }) {
  const [form, setForm] = useState(defaultForm)
  const [errors, setErrors] = useState({})

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  function handleSlider(key, value) {
    setForm(prev => ({
      ...prev,
      preferences: { ...prev.preferences, [key]: Number(value) },
    }))
  }

  function validate() {
    const newErrors = {}
    if (!form.currentWeight || isNaN(form.currentWeight) || Number(form.currentWeight) <= 0)
      newErrors.currentWeight = 'Enter a valid current weight'
    if (!form.targetWeight || isNaN(form.targetWeight) || Number(form.targetWeight) <= 0)
      newErrors.targetWeight = 'Enter a valid target weight'
    if (!form.weeklyBudget || isNaN(form.weeklyBudget) || Number(form.weeklyBudget) < 20)
      newErrors.weeklyBudget = 'Budget must be at least $20'
    if (form.timelineUnit !== 'no-timeline' && (!form.timelineValue || Number(form.timelineValue) <= 0))
      newErrors.timelineValue = 'Enter a valid timeline amount'
    return newErrors
  }

  function handleSubmit(e) {
    e.preventDefault()
    const newErrors = validate()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }
    onSubmit({
      ...form,
      currentWeight: Number(form.currentWeight),
      targetWeight: Number(form.targetWeight),
      weeklyBudget: Number(form.weeklyBudget),
      mealsPerDay: Number(form.mealsPerDay),
      timelineValue: form.timelineUnit === 'no-timeline' ? null : Number(form.timelineValue),
    })
  }

  function sliderLabel(value) {
    if (value < 30) return 'Low'
    if (value > 70) return 'High'
    return 'Neutral'
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-7">
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-1">Your Goals</h2>
        <p className="text-sm text-gray-500">Tell us about yourself and we'll build your perfect meal plan.</p>
      </div>

      {/* Weight Goal */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Weight Goal</label>
        <div className="flex gap-3">
          {['lose', 'maintain', 'gain'].map(goal => (
            <button
              key={goal}
              type="button"
              onClick={() => setForm(prev => ({ ...prev, weightGoal: goal }))}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                form.weightGoal === goal
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-brand-400'
              }`}
            >
              {goal.charAt(0).toUpperCase() + goal.slice(1)} Weight
            </button>
          ))}
        </div>
      </div>

      {/* Weight Inputs */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current Weight (lbs)</label>
          <input
            type="number"
            name="currentWeight"
            value={form.currentWeight}
            onChange={handleChange}
            placeholder="e.g. 185"
            className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 ${
              errors.currentWeight ? 'border-red-400' : 'border-gray-200'
            }`}
          />
          {errors.currentWeight && <p className="text-red-500 text-xs mt-1">{errors.currentWeight}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Target Weight (lbs)</label>
          <input
            type="number"
            name="targetWeight"
            value={form.targetWeight}
            onChange={handleChange}
            placeholder="e.g. 165"
            className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 ${
              errors.targetWeight ? 'border-red-400' : 'border-gray-200'
            }`}
          />
          {errors.targetWeight && <p className="text-red-500 text-xs mt-1">{errors.targetWeight}</p>}
        </div>
      </div>

      {/* Timeline */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Goal Timeline</label>
        <div className="flex gap-2 flex-wrap mb-3">
          {TIMELINE_UNITS.map(unit => (
            <button
              key={unit.value}
              type="button"
              onClick={() => setForm(prev => ({ ...prev, timelineUnit: unit.value, timelineValue: '' }))}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                form.timelineUnit === unit.value
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-brand-400'
              }`}
            >
              {unit.label}
            </button>
          ))}
        </div>
        {form.timelineUnit !== 'no-timeline' && (
          <div>
            <input
              type="number"
              name="timelineValue"
              value={form.timelineValue}
              onChange={handleChange}
              placeholder={`How many ${form.timelineUnit}?`}
              min="1"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 ${
                errors.timelineValue ? 'border-red-400' : 'border-gray-200'
              }`}
            />
            {errors.timelineValue && <p className="text-red-500 text-xs mt-1">{errors.timelineValue}</p>}
          </div>
        )}
      </div>

      {/* Budget */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Weekly Grocery Budget ($)</label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
          <input
            type="number"
            name="weeklyBudget"
            value={form.weeklyBudget}
            onChange={handleChange}
            placeholder="e.g. 75"
            className={`w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 ${
              errors.weeklyBudget ? 'border-red-400' : 'border-gray-200'
            }`}
          />
        </div>
        {errors.weeklyBudget && <p className="text-red-500 text-xs mt-1">{errors.weeklyBudget}</p>}
      </div>

      {/* Meals per day */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Meals Per Day</label>
        <div className="flex gap-3">
          {['2', '3', '4'].map(n => (
            <button
              key={n}
              type="button"
              onClick={() => setForm(prev => ({ ...prev, mealsPerDay: n }))}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                form.mealsPerDay === n
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-brand-400'
              }`}
            >
              {n} meals
            </button>
          ))}
        </div>
      </div>

      {/* Dietary Restrictions */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Dietary Restrictions <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          name="dietaryRestrictions"
          value={form.dietaryRestrictions}
          onChange={handleChange}
          placeholder="e.g. vegetarian, no nuts, gluten-free"
          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
        />
      </div>

      {/* Food Preference Sliders */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">Food Preferences</label>
        <div className="space-y-4">
          {SLIDERS.map(slider => (
            <div key={slider.key}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-gray-500">{slider.leftLabel}</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  form.preferences[slider.key] < 30
                    ? 'bg-blue-50 text-blue-600'
                    : form.preferences[slider.key] > 70
                    ? 'bg-brand-50 text-brand-600'
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {sliderLabel(form.preferences[slider.key])}
                </span>
                <span className="text-xs text-gray-500">{slider.rightLabel}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={form.preferences[slider.key]}
                onChange={e => handleSlider(slider.key, e.target.value)}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-300 text-white font-semibold rounded-xl transition-colors text-sm"
      >
        {isLoading ? 'Generating your meal plan...' : 'Generate My Meal Plan'}
      </button>
    </form>
  )
}
