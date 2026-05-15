# MealPrepper!!

An AI-powered weekly meal planner that generates a personalized 7-day meal plan based on your weight goals and grocery budget.

## What it does

Enter your current weight, target weight, weight goal (lose/maintain/gain), weekly grocery budget, and dietary restrictions. The app:

1. Generates a 7-day meal plan tailored to your calorie needs and budget
2. Automatically validates the plan against your goals — and regenerates if it doesn't meet them (up to 3 attempts)
3. Lets you refine the plan through a chat interface ("swap Tuesday dinner", "make it cheaper", etc.)

## Setup

### Prerequisites

- Node.js 20 or higher
- An OpenAI API key

### Installation

1. Clone the repository:
   ```
   git clone <your-repo-url>
   cd mealprepper
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create your environment file:
   ```
   cp .env.example .env
   ```

4. Open `.env` and replace `your_openai_api_key_here` with your actual OpenAI API key:
   ```
   VITE_OPENAI_API_KEY=sk-...
   ```

## Running the app

```
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

## Project structure

```
src/
  components/
    MealPlanForm.jsx      # User input form
    MealPlanDisplay.jsx   # Meal plan and shopping list output
    ChatPanel.jsx         # Multi-turn chat for refining the plan
    LoadingState.jsx      # Loading indicator with stage feedback
  services/
    openai.js             # All OpenAI API calls (generate, validate, chat)
  App.jsx                 # Main app logic and state
eval/
  eval.js                 # Evaluation script
  test_cases.json         # Labeled test cases
```
