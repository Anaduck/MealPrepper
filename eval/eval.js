/**
 * MealPrepper!! Evaluation Script
 *
 * Measures whether the AI-generated meal plans meet budget and calorie targets.
 *
 * Metric: Pass rate — percentage of test cases where the plan is within budget
 * AND within the expected calorie range.
 *
 * Usage:
 *   node eval/eval.js
 *
 * Requires VITE_OPENAI_API_KEY in .env
 */

import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import OpenAI from 'openai'
import dotenv from 'dotenv'

// Load .env from project root
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
dotenv.config({ path: join(__dirname, '..', '.env') })

const testCases = JSON.parse(readFileSync(join(__dirname, 'test_cases.json'), 'utf-8'))

const apiKey = process.env.VITE_OPENAI_API_KEY || process.env.OPENAI_API_KEY
if (!apiKey) {
  console.error('❌ No API key found. Make sure VITE_OPENAI_API_KEY is set in your .env file.')
  process.exit(1)
}
const client = new OpenAI({ apiKey })

function estimateCalorieTarget(weightGoal, currentWeight) {
  const bmr = currentWeight * 11
  if (weightGoal === 'lose') return Math.round(bmr * 0.8)
  if (weightGoal === 'gain') return Math.round(bmr * 1.25)
  return Math.round(bmr)
}

async function generatePlan(params, attempt = 1) {
  const { weightGoal, currentWeight, targetWeight, weeklyBudget, dietaryRestrictions, mealsPerDay } = params
  const calorieTarget = estimateCalorieTarget(weightGoal, currentWeight)

  const userPrompt = [
    'Create a 7-day meal plan for someone with the following goals:',
    '- Weight goal: ' + weightGoal + ' weight (current: ' + currentWeight + ' lbs, target: ' + targetWeight + ' lbs)',
    '- Daily calorie target: ' + calorieTarget + ' calories',
    '- Weekly grocery budget: $' + weeklyBudget,
    '- Meals per day: ' + mealsPerDay,
    '- Dietary restrictions: ' + (dietaryRestrictions || 'none'),
    '',
    'Return ONLY a valid JSON object. No markdown, no code blocks, no extra text:',
    '{',
    '  "weeklyEstimatedCost": number,',
    '  "averageDailyCalories": number,',
    '  "days": [{ "day": string, "meals": [...], "dailyCalories": number, "dailyCost": number }],',
    '  "shoppingList": [{ "item": string, "estimatedCost": number }]',
    '}',
  ].join('\n')

  const response = await client.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      {
        role: 'system',
        content: 'You are a professional nutritionist. Respond with valid JSON only. No markdown, no code blocks, no extra text.',
      },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.5,
  })

  const raw = response.choices[0].message.content.trim()

  try {
    return JSON.parse(raw)
  } catch (err) {
    if (attempt < 3) {
      // Retry on bad JSON — model occasionally returns malformed output
      await new Promise(r => setTimeout(r, 1500))
      return generatePlan(params, attempt + 1)
    }
    throw new Error('Invalid JSON after ' + attempt + ' attempts: ' + err.message)
  }
}

async function runEval() {
  console.log('🥗 MealPrepper!! Evaluation\n')
  console.log('Running ' + testCases.length + ' test cases...\n')

  const results = []

  for (const tc of testCases) {
    process.stdout.write('Test ' + tc.id + ': ' + tc.description + '... ')

    try {
      const plan = await generatePlan(tc.input)
      const calorieTarget = estimateCalorieTarget(tc.input.weightGoal, tc.input.currentWeight)

      const withinBudget = plan.weeklyEstimatedCost <= tc.expectedBudgetMax
      const withinCalories =
        plan.averageDailyCalories >= tc.expectedCalorieRange[0] &&
        plan.averageDailyCalories <= tc.expectedCalorieRange[1]

      const passed = withinBudget && withinCalories

      results.push({
        id: tc.id,
        description: tc.description,
        passed,
        withinBudget,
        withinCalories,
        actualCost: plan.weeklyEstimatedCost,
        expectedBudgetMax: tc.expectedBudgetMax,
        actualCalories: plan.averageDailyCalories,
        expectedCalorieRange: tc.expectedCalorieRange,
        calorieTarget,
      })

      console.log(passed ? '✅ PASS' : '❌ FAIL')
      if (!withinBudget) {
        console.log('   Budget: $' + plan.weeklyEstimatedCost + ' (max $' + tc.expectedBudgetMax + ')')
      }
      if (!withinCalories) {
        console.log('   Calories: ' + plan.averageDailyCalories + ' (expected ' + tc.expectedCalorieRange[0] + '–' + tc.expectedCalorieRange[1] + ')')
      }
    } catch (err) {
      console.log('💥 ERROR:', err.message)
      results.push({ id: tc.id, description: tc.description, passed: false, error: err.message })
    }

    // Small delay to avoid rate limiting
    await new Promise(r => setTimeout(r, 1000))
  }

  // Summary
  const passed = results.filter(r => r.passed).length
  const total = results.length
  const passRate = ((passed / total) * 100).toFixed(1)

  console.log('\n' + '='.repeat(50))
  console.log('📊 Results: ' + passed + '/' + total + ' passed (' + passRate + '% pass rate)')
  console.log('='.repeat(50))

  const budgetFails = results.filter(r => !r.passed && !r.withinBudget).length
  const calorieFails = results.filter(r => !r.passed && !r.withinCalories).length
  console.log('\nFailure breakdown:')
  console.log('  Over budget: ' + budgetFails)
  console.log('  Wrong calories: ' + calorieFails)

  return { passRate: Number(passRate), results }
}

runEval().catch(console.error)
