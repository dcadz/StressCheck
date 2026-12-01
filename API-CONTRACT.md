# StressCheck API Contract

## Endpoint

```http
POST /predict
Content-Type: application/json
```

## Request

```json
{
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
}
```

## Validation

| Field | Type | Required | Allowed |
|---|---|---:|---|
| `age` | integer | Yes | 17–25 |
| `sex` | string | Yes | `Male` or `Female` |
| `units_enrolled` | integer | Yes | 15–26 |
| `current_gwa` | number | Yes | 1.00–3.00 |
| `sleep_hours` | number | Yes | 2.5–10 |
| `resting_heart_rate` | integer or null | No | 52–113 |
| `daily_screen_time_hrs` | number | Yes | 0.5–18 |
| `weekly_exercise_min` | integer or null | No | 0–600 |
| `deadlines_this_week` | integer | Yes | 0–12 |
| `caffeine_cups_per_day` | integer | Yes | 0–7 |
| `social_support_1to5` | integer | Yes | 1–5 |
| `financial_worry_1to5` | integer | Yes | 1–5 |

Convert the two optional `null` values to missing values accepted by the saved preprocessing pipeline. Do not replace them with arbitrary values in the frontend.

## Successful response

```json
{
  "prediction": "Moderate",
  "probabilities": {
    "Low": 0.18,
    "Moderate": 0.55,
    "High": 0.27
  },
  "top_factors": [
    {
      "feature": "sleep_hours",
      "effect": "increases stress"
    },
    {
      "feature": "deadlines_this_week",
      "effect": "increases stress"
    },
    {
      "feature": "social_support_1to5",
      "effect": "decreases stress"
    }
  ],
  "error": null
}
```

## Response rules

- `prediction` must be exactly `Low`, `Moderate`, or `High`.
- All three probability keys must always be present.
- Probabilities must be numbers from 0 to 1 and total approximately 1.
- Return 3–5 factors when possible.
- A factor `feature` must use one of the 12 request field names.
- `effect` must be exactly `increases stress` or `decreases stress`.
- `error` must be `null` for a successful request.

## Failure behavior

Use an appropriate non-2xx status for server failures. Return a short generic message and log technical details only on the server. Never expose stack traces, filesystem paths, pipeline internals, or private configuration to the client.

The existing frontend catches non-2xx and network failures and displays:

> We couldn't get a prediction right now. Please check your connection and try again.
