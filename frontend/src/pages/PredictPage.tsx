import { useMemo, useState, type FormEvent } from "react";
import { predictStress, type PredictResponse, type StressPayload } from "../api";
import { AlertIcon, SparklesIcon } from "../components/Icons";
import { CustomSelect, FieldShell, TextInput } from "../components/FormField";
import {
  areRequiredFieldsValid,
  emptyValues,
  validateField,
  validateForm,
  type FieldName,
  type FormValues,
} from "../validation";

const exampleValues: FormValues = {
  age: "21",
  sex: "Female",
  units_enrolled: "21",
  current_gwa: "1.9",
  sleep_hours: "6.0",
  daily_screen_time_hrs: "6.5",
  caffeine_cups_per_day: "2",
  weekly_exercise_min: "",
  resting_heart_rate: "",
  deadlines_this_week: "3",
  social_support_1to5: "3",
  financial_worry_1to5: "3",
};

function payloadToValues(payload: StressPayload): FormValues {
  return Object.fromEntries(
    Object.entries(payload).map(([key, value]) => [key, value === null ? "" : String(value)]),
  ) as FormValues;
}

export function PredictPage({
  initialValues,
  onSuccess,
}: {
  initialValues: StressPayload | null;
  onSuccess: (result: PredictResponse, values: StressPayload) => void;
}) {
  const [values, setValues] = useState<FormValues>(
    initialValues ? payloadToValues(initialValues) : emptyValues,
  );
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(false);
  const canSubmit = useMemo(() => areRequiredFieldsValid(values), [values]);

  const setValue = (name: FieldName, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name] !== undefined) {
      setErrors((current) => ({ ...current, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (name: FieldName) => {
    setErrors((current) => ({
      ...current,
      [name]: validateField(name, values[name]),
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload: StressPayload = {
      age: Number(values.age),
      sex: values.sex as "Male" | "Female",
      units_enrolled: Number(values.units_enrolled),
      current_gwa: Number(values.current_gwa),
      sleep_hours: Number(values.sleep_hours),
      resting_heart_rate: values.resting_heart_rate ? Number(values.resting_heart_rate) : null,
      daily_screen_time_hrs: Number(values.daily_screen_time_hrs),
      weekly_exercise_min: values.weekly_exercise_min ? Number(values.weekly_exercise_min) : null,
      deadlines_this_week: Number(values.deadlines_this_week),
      caffeine_cups_per_day: Number(values.caffeine_cups_per_day),
      social_support_1to5: Number(values.social_support_1to5),
      financial_worry_1to5: Number(values.financial_worry_1to5),
    };

    setApiError(false);
    setLoading(true);
    try {
      const response = await predictStress(payload);
      if (response.error) {
        setApiError(true);
      } else {
        onSuccess(response, payload);
      }
    } catch {
      setApiError(true);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setValues(emptyValues);
    setErrors({});
    setApiError(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto mb-9 max-w-2xl text-center">
        <span className="eyebrow">Student wellbeing, made understandable</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          How stressed might a student be?
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
          Share a few details about academics and daily habits to explore a
          learning model’s estimate.
        </p>
      </div>

      {apiError && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100" role="alert">
          <AlertIcon className="mt-0.5 size-5 shrink-0" />
          <p className="flex-1 font-semibold">
            We couldn&apos;t get a prediction right now. Please check your
            connection and try again.
          </p>
          <button className="focus-ring rounded px-1 font-bold" onClick={() => setApiError(false)} aria-label="Dismiss error">
            ×
          </button>
        </div>
      )}

      <form className="card overflow-hidden" onSubmit={handleSubmit} noValidate>
        <div className="border-b border-slate-100 px-6 py-6 sm:flex sm:items-center sm:justify-between sm:px-10 dark:border-slate-800">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Student details</h2>
            <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300">
              Fields marked with <span className="font-bold text-indigo-600 dark:text-indigo-300">*</span> are required.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setValues(exampleValues);
              setErrors({});
            }}
            className="button-secondary mt-4 gap-2 border-indigo-300 text-indigo-700 hover:border-indigo-400 hover:bg-indigo-50 sm:mt-0 dark:border-indigo-700 dark:text-indigo-200 dark:hover:bg-indigo-950"
          >
            <SparklesIcon className="size-4" />
            Fill with example
          </button>
        </div>

        <div className="space-y-12 p-6 sm:p-10">
          <FieldGroup title="About you" description="A few basics about your current study load.">
            <FieldShell id="age" label="Age" required allowed="17–25" error={errors.age}>
              <TextInput id="age" type="number" inputMode="numeric" min="17" max="25" step="1" value={values.age} onChange={(e) => setValue("age", e.target.value)} onBlur={() => handleBlur("age")} error={errors.age} />
            </FieldShell>
            <FieldShell id="sex" label="Sex" required allowed="Male or Female" error={errors.sex}>
              <CustomSelect id="sex" value={values.sex} onChange={(value) => setValue("sex", value)} onBlur={() => handleBlur("sex")} error={errors.sex} />
            </FieldShell>
            <FieldShell id="units_enrolled" label="Units enrolled" required allowed="15–26" error={errors.units_enrolled}>
              <TextInput id="units_enrolled" type="number" inputMode="numeric" min="15" max="26" step="1" value={values.units_enrolled} onChange={(e) => setValue("units_enrolled", e.target.value)} onBlur={() => handleBlur("units_enrolled")} error={errors.units_enrolled} />
            </FieldShell>
            <FieldShell id="current_gwa" label="Current GWA" required allowed="1.00–3.00" helper="Philippine scale: 1.00 is the highest" error={errors.current_gwa}>
              <TextInput id="current_gwa" type="number" inputMode="decimal" min="1" max="3" step="0.01" value={values.current_gwa} onChange={(e) => setValue("current_gwa", e.target.value)} onBlur={() => handleBlur("current_gwa")} error={errors.current_gwa} />
            </FieldShell>
          </FieldGroup>

          <FieldGroup title="Daily habits" description="Think about a typical day or week recently.">
            <FieldShell id="sleep_hours" label="Sleep per night (hours)" required allowed="2.5–10 hours" error={errors.sleep_hours}>
              <TextInput id="sleep_hours" type="number" inputMode="decimal" min="2.5" max="10" step="0.1" value={values.sleep_hours} onChange={(e) => setValue("sleep_hours", e.target.value)} onBlur={() => handleBlur("sleep_hours")} error={errors.sleep_hours} />
            </FieldShell>
            <FieldShell id="daily_screen_time_hrs" label="Daily screen time (hours)" required allowed="0.5–18 hours" error={errors.daily_screen_time_hrs}>
              <TextInput id="daily_screen_time_hrs" type="number" inputMode="decimal" min="0.5" max="18" step="0.1" value={values.daily_screen_time_hrs} onChange={(e) => setValue("daily_screen_time_hrs", e.target.value)} onBlur={() => handleBlur("daily_screen_time_hrs")} error={errors.daily_screen_time_hrs} />
            </FieldShell>
            <FieldShell id="caffeine_cups_per_day" label="Caffeine (cups per day)" required allowed="0–7 cups" error={errors.caffeine_cups_per_day}>
              <TextInput id="caffeine_cups_per_day" type="number" inputMode="numeric" min="0" max="7" step="1" value={values.caffeine_cups_per_day} onChange={(e) => setValue("caffeine_cups_per_day", e.target.value)} onBlur={() => handleBlur("caffeine_cups_per_day")} error={errors.caffeine_cups_per_day} />
            </FieldShell>
            <FieldShell id="weekly_exercise_min" label="Weekly exercise (minutes)" optional allowed="0–600 minutes" helper="Leave blank if unknown. We'll use a typical value." error={errors.weekly_exercise_min}>
              <TextInput id="weekly_exercise_min" type="number" inputMode="numeric" min="0" max="600" step="1" value={values.weekly_exercise_min} onChange={(e) => setValue("weekly_exercise_min", e.target.value)} onBlur={() => handleBlur("weekly_exercise_min")} error={errors.weekly_exercise_min} />
            </FieldShell>
            <FieldShell id="resting_heart_rate" label="Resting heart rate (bpm)" optional allowed="52–113 bpm" helper="Leave blank if unknown. We'll use a typical value." error={errors.resting_heart_rate}>
              <TextInput id="resting_heart_rate" type="number" inputMode="numeric" min="52" max="113" step="1" value={values.resting_heart_rate} onChange={(e) => setValue("resting_heart_rate", e.target.value)} onBlur={() => handleBlur("resting_heart_rate")} error={errors.resting_heart_rate} />
            </FieldShell>
          </FieldGroup>

          <FieldGroup title="This week" description="How things feel right now.">
            <FieldShell id="deadlines_this_week" label="Deadlines this week" required allowed="0–12 deadlines" error={errors.deadlines_this_week}>
              <TextInput id="deadlines_this_week" type="number" inputMode="numeric" min="0" max="12" step="1" value={values.deadlines_this_week} onChange={(e) => setValue("deadlines_this_week", e.target.value)} onBlur={() => handleBlur("deadlines_this_week")} error={errors.deadlines_this_week} />
            </FieldShell>
            <SliderField id="social_support_1to5" label="Social support" helper="1 = very little, 5 = a lot" value={values.social_support_1to5} onChange={(value) => setValue("social_support_1to5", value)} onBlur={() => handleBlur("social_support_1to5")} />
            <SliderField id="financial_worry_1to5" label="Financial worry" helper="1 = not worried, 5 = very worried" value={values.financial_worry_1to5} onChange={(value) => setValue("financial_worry_1to5", value)} onBlur={() => handleBlur("financial_worry_1to5")} />
          </FieldGroup>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-6 sm:flex-row sm:justify-end sm:px-10 dark:border-slate-800 dark:bg-slate-900/50">
          <button type="button" onClick={reset} className="button-secondary">Reset form</button>
          <button type="submit" disabled={!canSubmit || loading} className="button-primary">
            {loading && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {loading ? "Analyzing..." : "Predict stress level"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FieldGroup({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{title}</legend>
      <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300">{description}</p>
      <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function SliderField({
  id,
  label,
  helper,
  value,
  onChange,
  onBlur,
}: {
  id: FieldName;
  label: string;
  helper: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}) {
  return (
    <FieldShell id={id} label={label} required allowed="1–5" helper={helper}>
      <div className="flex items-center gap-4">
        <input
          id={id}
          type="range"
          min="1"
          max="5"
          step="1"
          value={value || "3"}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-describedby={`${id}-help`}
          className="range-input min-w-0 flex-1"
        />
        <output htmlFor={id} className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-100 text-base font-extrabold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
          {value}
        </output>
      </div>
    </FieldShell>
  );
}
