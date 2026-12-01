export type StressLevel = "Low" | "Moderate" | "High";

export interface StressPayload {
  age: number;
  sex: "Male" | "Female";
  units_enrolled: number;
  current_gwa: number;
  sleep_hours: number;
  resting_heart_rate: number | null;
  daily_screen_time_hrs: number;
  weekly_exercise_min: number | null;
  deadlines_this_week: number;
  caffeine_cups_per_day: number;
  social_support_1to5: number;
  financial_worry_1to5: number;
}

export interface PredictResponse {
  prediction: StressLevel;
  probabilities: Record<StressLevel, number>;
  top_factors: Array<{
    feature: keyof StressPayload;
    effect: "increases stress" | "decreases stress";
  }>;
  error: string | null;
}

export async function predictStress(
  payload: StressPayload,
): Promise<PredictResponse> {
  const apiUrl = import.meta.env.VITE_API_URL;

  if (!apiUrl) {
    throw new Error("Prediction service is not configured.");
  }

  const response = await fetch(`${apiUrl}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Prediction request failed.");
  }

  return (await response.json()) as PredictResponse;
}