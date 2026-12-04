# StressCheck

StressCheck is a web application that estimates whether a university student's stress level is **Low**, **Moderate**, or **High** from 12 inputs about academics, daily habits, and wellbeing. It is a CS 105 Machine Learning final project (ISAT-U CCI).

> **Disclaimer:** The model is trained on synthetic data and is for educational purposes only. It is not a medical or psychological diagnosis and must not be used for real academic, medical, or personal decisions.

## Live demo

| Service | Link |
|---|---|
| Web application | <https://stress-check-coral.vercel.app> |
| API health check | <https://stresscheck-api.onrender.com/health> |

## Features

- Input form with required-field, data-type, and range validation
- Predicted stress level with the probability of each class
- Up to five factors that influenced each prediction
- "About the Model" page with the algorithm, dataset, test performance, and feature importance
- Plain-language error message when the prediction service is unavailable
- Responsive layout and dark mode

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4 |
| Backend | Python 3.11, FastAPI, Uvicorn, Pydantic |
| Machine learning | scikit-learn 1.6.1, pandas, NumPy, joblib |

## Project structure

```text
.
├── backend/
│   ├── main.py                  # FastAPI app
│   ├── model/                   # Saved model used by the API
│   ├── requirements.txt
│   └── .python-version
├── frontend/
│   ├── src/                     # Pages, components, validation, API client
│   ├── docs/                    # Live demo walkthrough
│   └── package.json
├── model-and-data/
│   ├── ML_Final_Project.ipynb   # EDA, preprocessing, training, evaluation
│   ├── S5_student_stress_level.csv
│   └── student_stress_final_model.joblib
├── project-documents/           # Project requirements and rubric
└── API-CONTRACT.md              # Request and response format
```

## Setup and run

### Prerequisites

- Python 3.11 (the project pins 3.11.11)
- Node.js 22
- pnpm 10

Run the backend and the frontend in two separate terminals.

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- Health check: <http://localhost:8000/health>
- Interactive API docs: <http://localhost:8000/docs>

### 2. Frontend

Create `frontend/.env.local` with the API address (no trailing slash):

```env
VITE_API_URL=http://localhost:8000
```

Then run:

```bash
cd frontend
pnpm install
pnpm dev
```

Open <http://localhost:8443>.

To create a production build:

```bash
pnpm build      # output in frontend/dist
pnpm preview
```

## API

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Reports service status and whether the model is loaded |
| `POST` | `/predict` | Returns the prediction, probabilities, and top factors |

Example request:

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "age": 21,
    "sex": "Female",
    "units_enrolled": 21,
    "current_gwa": 1.9,
    "sleep_hours": 6.0,
    "resting_heart_rate": null,
    "daily_screen_time_hrs": 6.5,
    "weekly_exercise_min": null,
    "deadlines_this_week": 3,
    "caffeine_cups_per_day": 2,
    "social_support_1to5": 3,
    "financial_worry_1to5": 3
  }'
```

### Input fields

| Field | Description | Allowed values | Required |
|---|---|---|---|
| `age` | Age in years | 17–25 (whole number) | Yes |
| `sex` | Sex | `Male` or `Female` | Yes |
| `units_enrolled` | Units enrolled | 15–26 (whole number) | Yes |
| `current_gwa` | Current general weighted average | 1.00–3.00 | Yes |
| `sleep_hours` | Sleep per night, in hours | 2.5–10 | Yes |
| `resting_heart_rate` | Resting heart rate, in bpm | 52–113 (whole number) | No |
| `daily_screen_time_hrs` | Daily screen time, in hours | 0.5–18 | Yes |
| `weekly_exercise_min` | Weekly exercise, in minutes | 0–600 (whole number) | No |
| `deadlines_this_week` | Deadlines this week | 0–12 (whole number) | Yes |
| `caffeine_cups_per_day` | Caffeine, in cups per day | 0–7 (whole number) | Yes |
| `social_support_1to5` | Social support rating | 1–5 (whole number) | Yes |
| `financial_worry_1to5` | Financial worry rating | 1–5 (whole number) | Yes |

See [`API-CONTRACT.md`](API-CONTRACT.md) for the response format.

## Machine learning

### Problem and data

- **Task:** three-class classification of `stress_level`
- **Target users:** college students aged 17–25 who want an educational self-check
- **Dataset:** S5 Student Stress Level, a synthetic dataset provided by the course instructor (Western Visayas context), 2,200 rows × 14 columns
- **Class balance:** Moderate 40%, Low 35%, High 25%
- **Missing values:** `resting_heart_rate` and `weekly_exercise_min`, 88 rows (4%) each
- `respondent_id` is dropped before training

### Final pipeline

1. Stratified 80/20 split (1,760 training, 440 test, `random_state=42`)
2. Numeric features: median imputation, then standard scaling
3. `sex`: most-frequent imputation, then one-hot encoding
4. Hyperparameter tuning with 5-fold stratified cross-validation, scored by macro F1

Preprocessing is saved inside the same scikit-learn pipeline as the classifier, so the API applies the same transformations used in training.

The notebook compares outlier capping, class weights and engineered features by cross-validation; none improved macro F1.

The notebook also contains an earlier exploratory pipeline (70/15/15 split, engineered features, outlier capping, and SMOTE). **It is not part of the deployed model.**

### Model comparison

| Model | Tuning | CV macro F1 | Test accuracy | Test macro F1 | Test ROC-AUC (macro, OvR) |
|---|---|---|---|---|---|
| **Logistic Regression (baseline, selected)** | Grid search | **0.7027 ± 0.0144** | **0.7250** | **0.7288** | **0.8697** |
| Stacking (LR + RF + GB) | Uses tuned base models | 0.6947 ± 0.0136 | 0.6955 | 0.6997 | 0.8662 |
| Gradient Boosting | Randomized search | 0.6602 ± 0.0221 | 0.6773 | 0.6795 | 0.8428 |
| Random Forest | Randomized search | 0.6550 ± 0.0313 | 0.6227 | 0.6217 | 0.8182 |

The selected model is **Multinomial Logistic Regression with `C = 1.0`**, chosen by cross-validation. It also ranked first on the test set.

### Test performance of the selected model

Macro precision: **0.7405**. Macro recall: **0.7210**.

| Class | Precision | Recall | F1 | Test records |
|---|---|---|---|---|
| Low | 0.8069 | 0.7597 | 0.7826 | 154 |
| Moderate | 0.6414 | 0.7216 | 0.6791 | 176 |
| High | 0.7732 | 0.6818 | 0.7246 | 110 |

Of 121 misclassified test records, 120 were between neighboring levels. The confusion matrix and ROC curves are in the notebook.

### Feature importance

Permutation importance on the test set (mean drop in macro F1):

| Feature | Importance |
|---|---|
| Sleep hours | 0.163 |
| Deadlines this week | 0.145 |
| Financial worry | 0.138 |
| Resting heart rate | 0.083 |
| Social support | 0.079 |
| Weekly exercise | 0.061 |
| Current GWA | 0.052 |
| Daily screen time | 0.048 |
| Units enrolled | 0.032 |
| Caffeine intake | 0.017 |
| Age | 0.009 |
| Sex | 0.004 |

### How per-prediction factors work

For each request, the API multiplies each transformed input value by the difference between the model's High and Low coefficients, then returns the five largest contributions. These are approximate explanations of the model's behavior, not causes of stress.

### Running the notebook

The notebook was written for Google Colab. Upload `S5_student_stress_level.csv` to the session and run the cells in order. It uses pandas, NumPy, Matplotlib, seaborn, scikit-learn, imbalanced-learn, and joblib. Use scikit-learn 1.6.1 if you re-export the model.

After retraining, copy the new `student_stress_final_model.joblib` into `backend/model/`.

## Deployment notes

- **Backend:** use `backend` as the root directory, install with `pip install -r requirements.txt`, and start with `uvicorn main:app --host 0.0.0.0 --port $PORT`.
- **Frontend:** use `frontend` as the root directory, set `VITE_API_URL` before building, build with `pnpm build`, and publish `dist`.
- **Page routing:** `frontend/vercel.json` serves `index.html` for all paths, so that refreshing `/about` works.
- **CORS:** the API allows the deployed frontend and `http://localhost:8443`. Set `ALLOWED_ORIGINS` (comma-separated) to change this.

## Limitations, ethics, and privacy

- Results come from synthetic data and are not real-world facts.
- Moderate has the lowest precision of the three classes.
- Some High stress cases are predicted as Moderate (High recall is 0.68).
- The model cannot account for personal circumstances.
- It should not be used to judge, label, or screen real students.
- The application code does not store submitted answers. Hosting providers may keep their own request logs.
- Any use with real personal data would need informed consent and compliance with the Data Privacy Act of 2012 (RA 10173).

If you are struggling, consider talking to your campus guidance office or a trusted person.
