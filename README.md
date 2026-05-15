# MealPrepper!!

A meal planner that generates a week-long meal plan based on user defined weight goals, diet preferences, and budget constraints.

## What it does

Enter your current weight, target weight, weight goal (lose/maintain/gain), weekly grocery budget, and dietary restrictions. 

1. Press "Generate My Meal Plan" and the website will begin creating a 7-day meal plan tailored to the calorie needs and budget
2. The app will automatically validate the plan against your goals, and recreates the plan if it doesn't meet them (up to 3 attempts)
3. Lets you refine the plan through simple interface bubbles ("swap Tuesday dinner", "make it cheaper", etc.)

## Setup

### Prerequisites

- Node.js 20 or higher
- An OpenAI API key

### Installation

1. Clone the repository — this creates a new folder automatically:
   ```
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   ```

2. Navigate into the newly created folder:
   ```
   cd YOUR_REPO_NAME
   ```

3. Install dependencies:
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

Then open the URL shown in the terminal (typically `http://localhost:5173`) in your browser.

## Running the eval

```
node eval/eval.js
```

## Project structure

```
src/
  components/
    MealPlanForm.jsx      # User input form with sliders and timeline
    MealPlanDisplay.jsx   # Meal plan and shopping list output
    RefinePanel.jsx       # Quick-action buttons to refine the plan
    LoadingState.jsx      # Loading indicator with stage feedback
  services/
    openai.js             # All OpenAI API calls (generate, validate, refine)
  App.jsx                 # Main app logic and state
eval/
  eval.js                 # Evaluation script
  test_cases.json         # 10 labeled test cases
```
