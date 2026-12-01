# StressCheck — Member 4 to Member 5 Handoff

## What is complete

Member 4 completed the React + TypeScript + Tailwind frontend, including:

- Responsive desktop, tablet, and mobile UI
- All 12 model input fields using the exact dataset field names
- Required, numeric, whole-number, and range validation
- Optional handling for `resting_heart_rate` and `weekly_exercise_min`
- Loading state, result layout, confidence bars, and factor-explanation layout
- Friendly API failure banner with preserved inputs
- About the Model page with notebook-aligned metrics
- Synthetic/educational disclaimers
- Dark mode and accessibility features
- Live demo walkthrough at `frontend/docs/live-demo-walkthrough.md`

The frontend production build passed with `pnpm build` before handoff.

## Critical current limitation

`frontend/src/api.ts` still returns mock data after a one-second delay. The mock always returns Moderate. Replace only the body of `predictStress()` with the real API request. Keep all backend communication in this file.

## Your Member 5 responsibilities

1. Build a Python API, preferably FastAPI, with `POST /predict`.
2. Load `model-and-data/student_stress_final_model.joblib` once at startup.
3. Use the saved pipeline directly so preprocessing matches training.
4. Return real predictions and `predict_proba` values.
5. Return 3–5 per-prediction feature explanations.
6. Preserve the exact request/response contract in `API-CONTRACT.md`.
7. Never return raw stack traces or model internals to users.
8. Deploy the Python API publicly.
9. Set the frontend environment variable `VITE_API_URL` to the API origin, without a trailing slash.
10. Replace the mock in `frontend/src/api.ts` with the fetch implementation shown below.
11. Test the integrated app, including a stopped/unavailable API.
12. Manage the final GitHub repository, root README, Python `requirements.txt`, ethics/conclusion documentation, and public deployment URL.

## Required frontend integration

Replace the current `predictStress()` implementation with:

```ts
export async function predictStress(
  payload: StressPayload,
): Promise<PredictResponse> {
  const apiUrl = import.meta.env.VITE_API_URL;

  if (!apiUrl) {
    throw new Error("Prediction service is not configured.");
  }

  const response = await fetch(`${apiUrl}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Prediction request failed.");
  }

  return (await response.json()) as PredictResponse;
}
```

Configure the frontend with:

```env
VITE_API_URL=https://your-api-host.example
```

Do not commit `.env` or `.env.local`.

## Model facts

- Final model: Tuned Multinomial Logistic Regression
- Selected hyperparameter: `C = 1.0`
- Saved with scikit-learn `1.6.1`
- Final experiment: stratified 80/20 split
- Training records: 1,760
- Held-out test records: 440
- Test accuracy: 0.7250
- Macro precision: 0.7405
- Macro recall: 0.7210
- Macro F1: 0.7288
- Macro ROC-AUC: 0.8697

The notebook contains an earlier exploratory feature-engineering pipeline and a later final 80/20 experiment. The attached `.joblib` and frontend About page correspond to the later final experiment.

## Suggested backend dependencies

Pin scikit-learn to the model's saved version:

```txt
fastapi
uvicorn[standard]
pandas
numpy
joblib
scikit-learn==1.6.1
pydantic
```

## Validation ownership

The frontend already validates inputs. The backend must repeat the same validation because client-side validation can be bypassed. See `API-CONTRACT.md` for exact ranges.

## Final integration QA

- [ ] API health endpoint works
- [ ] All 12 fields reach the API with exact names
- [ ] Blank optional values arrive as `null` and are handled as missing values
- [ ] Different inputs produce different probabilities
- [ ] Probabilities total approximately 1
- [ ] Prediction is exactly `Low`, `Moderate`, or `High`
- [ ] Three to five factors use exact feature names
- [ ] API outage shows the existing friendly frontend banner
- [ ] No stack trace appears in the UI
- [ ] `pnpm build` passes after integration
- [ ] Public frontend works on desktop and mobile
- [ ] Public API allows the deployed frontend origin through CORS
- [ ] Public URL is added to the final README
- [ ] Mock handoff note is removed from the walkthrough before recording the final demo
