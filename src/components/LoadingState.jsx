export default function LoadingState({ stage }) {
  const stages = [
    { key: 'generating', label: 'Generating your meal plan...', icon: '🍽️' },
    { key: 'validating', label: 'Validating budget & calories...', icon: '✅' },
    { key: 'regenerating', label: 'Adjusting plan to meet your goals...', icon: '🔄' },
  ]

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 flex flex-col items-center gap-6">
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-4 border-brand-100 border-t-brand-600 animate-spin" />
      </div>
      <div className="text-center space-y-2">
        <p className="text-gray-800 font-medium">
          {stages.find(s => s.key === stage)?.icon}{' '}
          {stages.find(s => s.key === stage)?.label || 'Working on it...'}
        </p>
        <p className="text-sm text-gray-400">This usually takes 10–20 seconds</p>
      </div>
      <div className="flex gap-2">
        {stages.map(s => (
          <div
            key={s.key}
            className={`h-1.5 w-8 rounded-full transition-all duration-500 ${
              s.key === stage ? 'bg-brand-600' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
