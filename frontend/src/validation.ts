export type FieldName =
  | "age"
  | "sex"
  | "units_enrolled"
  | "current_gwa"
  | "sleep_hours"
  | "daily_screen_time_hrs"
  | "caffeine_cups_per_day"
  | "weekly_exercise_min"
  | "resting_heart_rate"
  | "deadlines_this_week"
  | "social_support_1to5"
  | "financial_worry_1to5";

export type FormValues = Record<FieldName, string>;

export interface FieldRule {
  label: string;
  required: boolean;
  type: "number" | "integer" | "select";
  min?: number;
  max?: number;
}

export const fieldRules: Record<FieldName, FieldRule> = {
  age: { label: "Age", required: true, type: "integer", min: 17, max: 25 },
  sex: { label: "Sex", required: true, type: "select" },
  units_enrolled: {
    label: "Units enrolled",
    required: true,
    type: "integer",
    min: 15,
    max: 26,
  },
  current_gwa: {
    label: "Current GWA",
    required: true,
    type: "number",
    min: 1,
    max: 3,
  },
  sleep_hours: {
    label: "Sleep per night (hours)",
    required: true,
    type: "number",
    min: 2.5,
    max: 10,
  },
  daily_screen_time_hrs: {
    label: "Daily screen time (hours)",
    required: true,
    type: "number",
    min: 0.5,
    max: 18,
  },
  caffeine_cups_per_day: {
    label: "Caffeine (cups per day)",
    required: true,
    type: "integer",
    min: 0,
    max: 7,
  },
  weekly_exercise_min: {
    label: "Weekly exercise (minutes)",
    required: false,
    type: "integer",
    min: 0,
    max: 600,
  },
  resting_heart_rate: {
    label: "Resting heart rate (bpm)",
    required: false,
    type: "integer",
    min: 52,
    max: 113,
  },
  deadlines_this_week: {
    label: "Deadlines this week",
    required: true,
    type: "integer",
    min: 0,
    max: 12,
  },
  social_support_1to5: {
    label: "Social support",
    required: true,
    type: "integer",
    min: 1,
    max: 5,
  },
  financial_worry_1to5: {
    label: "Financial worry",
    required: true,
    type: "integer",
    min: 1,
    max: 5,
  },
};

export const emptyValues: FormValues = {
  age: "",
  sex: "",
  units_enrolled: "",
  current_gwa: "",
  sleep_hours: "",
  daily_screen_time_hrs: "",
  caffeine_cups_per_day: "",
  weekly_exercise_min: "",
  resting_heart_rate: "",
  deadlines_this_week: "",
  // Sliders start at the midpoint so the stored value matches what is shown
  social_support_1to5: "3",
  financial_worry_1to5: "3",
};

export function validateField(name: FieldName, value: string): string {
  const rule = fieldRules[name];
  if (value.trim() === "") {
    return rule.required ? "This field is required." : "";
  }
  if (rule.type === "select") return "";

  const numericValue = Number(value);
  if (Number.isNaN(numericValue)) return "Please enter a number.";
  if (rule.type === "integer" && !Number.isInteger(numericValue)) {
    return "Please enter a whole number.";
  }
  if (
    (rule.min !== undefined && numericValue < rule.min) ||
    (rule.max !== undefined && numericValue > rule.max)
  ) {
    return `${rule.label} must be between ${rule.min} and ${rule.max}.`;
  }
  return "";
}

export function validateForm(values: FormValues): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};
  (Object.keys(fieldRules) as FieldName[]).forEach((name) => {
    const error = validateField(name, values[name]);
    if (error) errors[name] = error;
  });
  return errors;
}

export function areRequiredFieldsValid(values: FormValues): boolean {
  return (Object.keys(fieldRules) as FieldName[])
    .filter((name) => fieldRules[name].required)
    .every((name) => !validateField(name, values[name]));
}
