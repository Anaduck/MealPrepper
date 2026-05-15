import { useState } from 'react'
import MealPlanForm from './components/MealPlanForm'
import MealPlanDisplay from './components/MealPlanDisplay'
import RefinePanel from './components/RefinePanel'
import LoadingState from './components/LoadingState'
import { generateMealPlan, validateMealPlan, regenerateMealPlan, refineMealPlan } from './services/openai'

const MAX_RETRIES = 3

export default function App() {
  const [stage, setStage] = useState('form') // 'form' | 'loading' | 'result' | 'error'
  const [loadingStage, setLoadingStage] = useState('generating')
  const [mealPlan, setMealPlan] = useState(null)
  const [validationResult, setValidationResult] = useState(null)
  const [userParams, setUserParams] = useState(null)
  const [isRefining, setIsRefining] = useState(false)
  const [error, setError] = useState(null)

  async function handleFormSubmit(params) {
    setUserParams(params)
    setStage('loading')
    setLoadingStage('generating')
    setError(null)

    try {
      // Step 1: Generate initial meal plan
      let plan = await generateMealPlan(params)

      // Step 2: Validate it (quality control loop)
      setLoadingStage('validating')
      let validation = await validateMealPlan(plan, params)

      // Step 3: Retry up to MAX_RETRIES if validation fails
      let attempts = 1
      while (!validation.passed && attempts < MAX_RETRIES) {
        setLoadingStage('regenerating')
        plan = await regenerateMealPlan(params, plan, validation)
        setLoadingStage('validating')
        validation = await validateMealPlan(plan, params)
        attempts++
      }

      setMealPlan(plan)
      setValidationResult(validation)
      setStage('result')
    } catch (err) {
      console.error('Error generating meal plan:', err)
      if (err.message?.includes('API key') || err.message?.includes('401')) {
        setError('Invalid or missing OpenAI API key. Please check your .env file.')
      } else if (err.message?.includes('JSON') || err instanceof SyntaxError) {
        setError('The AI returned an unexpected response. Please try again.')
      } else {
        setError(err.message || 'Something went wrong. Please try again.')
      }
      setStage('error')
    }
  }

  async function handleRefine(request) {
    setIsRefining(true)
    try {
      const result = await refineMealPlan(mealPlan, userParams, request)
      if (result.updatedPlan) {
        setMealPlan(result.updatedPlan)
      }
      return result
    } catch (err) {
      console.error('Refine error:', err)
      return { message: 'Something went wrong. Please try again.', updatedPlan: null }
    } finally {
      setIsRefining(false)
    }
  }

  function handleReset() {
    setStage('form')
    setMealPlan(null)
    setValidationResult(null)
    setUserParams(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <span className="text-2xl">🥗</span>
          <div>
            <h1 className="text-lg font-bold text-gray-900">MealPrepper!!</h1>
            <p className="text-xs text-gray-400">AI-powered meal planning for your goals & budget</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {stage === 'form' && (
          <MealPlanForm onSubmit={handleFormSubmit} isLoading={false} />
        )}

        {stage === 'loading' && (
          <LoadingState stage={loadingStage} />
        )}

        {stage === 'error' && (
          <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-8 text-center space-y-4">
            <div className="text-4xl">⚠️</div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Something went wrong</h2>
              <p className="text-sm text-gray-500 mt-1">{error}</p>
            </div>
            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-medium transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {stage === 'result' && mealPlan && (
          <>
            <MealPlanDisplay
              mealPlan={mealPlan}
              validationResult={validationResult}
              onReset={handleReset}
            />
            <RefinePanel
              onRefine={handleRefine}
              isLoading={isRefining}
            />
          </>
        )}
      </main>
    </div>
  )
}
