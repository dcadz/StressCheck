import type { PredictResponse, StressLevel, StressPayload } from "../api";
import { ArrowIcon, CheckIcon } from "../components/Icons";

const levelCopy: Record<StressLevel, string> = {
  Low: "These answers look similar to students in the dataset who reported low stress.",
  Moderate: "These answers look similar to students in the dataset who reported moderate stress.",
  High: "These answers look similar to students in the dataset who reported high stress.",
};

const featureNames: Record<keyof StressPayload, string> = {
  age: "Age",
  sex: "Sex",
  units_enrolled: "Units enrolled",
  current_gwa: "Current GWA",
  sleep_hours: "Sleep hours",
  resting_heart_rate: "Resting heart rate",
  daily_screen_time_hrs: "Daily screen time",
  weekly_exercise_min: "Weekly exercise",
  deadlines_this_week: "Deadlines this week",
  caffeine_cups_per_day: "Caffeine intake",
  social_support_1to5: "Social support",
  financial_worry_1to5: "Financial worry",
};

export function ResultPage({
  result,
  onBack,
}: {
  result: PredictResponse;
  onBack: () => void;
}) {
  const level = result.prediction;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-7">
        <span className="eyebrow">Your model result</span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Here’s what the model found
        </h1>
      </div>

      <section className="card animate-in overflow-hidden">
        <div className="p-6 text-center sm:p-10">
          <div className={`result-icon result-icon-${level.toLowerCase()}`}>
            <CheckIcon className="size-9" />
          </div>
          <div className={`result-badge result-badge-${level.toLowerCase()}`}>
            {level} stress
          </div>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            {levelCopy[level]}
          </p>
        </div>

        <div className="grid gap-8 border-t border-slate-100 p-6 sm:p-8 md:grid-cols-2 dark:border-slate-800">
          <div>
            <h2 className="section-title">Confidence</h2>
            <div className="mt-5 space-y-5">
              {(["Low", "Moderate", "High"] as StressLevel[]).map((item) => {
                const percent = Math.round(result.probabilities[item] * 100);
                return (
                  <div key={item}>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className={item === level ? "font-extrabold text-slate-900 dark:text-white" : "font-medium text-slate-600 dark:text-slate-300"}>
                        {item}
                      </span>
                      <span className="font-bold">{percent}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full ${item === level ? `bar-${item.toLowerCase()}` : "bg-slate-300 dark:bg-slate-600"}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="section-title">What influenced this result</h2>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {result.top_factors.map((factor) => {
                const increases = factor.effect === "increases stress";
                return (
                  <div key={factor.feature} className="flex items-center gap-3 py-3.5">
                    <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${increases ? "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300" : "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300"}`}>
                      <ArrowIcon direction={increases ? "up" : "down"} className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{featureNames[factor.feature]}</p>
                      <p className={`text-xs font-semibold ${increases ? "text-orange-700 dark:text-orange-300" : "text-sky-700 dark:text-sky-300"}`}>
                        {factor.effect}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-6 dark:border-teal-900 dark:bg-teal-950/60">
        <h2 className="text-lg font-extrabold text-teal-950 dark:text-teal-100">A few gentle reminders</h2>
        <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-teal-900 sm:grid-cols-3 dark:text-teal-200">
          <li>• Protect a consistent sleep routine.</li>
          <li>• Take short breaks between study blocks.</li>
          <li>• Talk to someone you trust.</li>
        </ul>
        <p className="mt-4 border-t border-teal-200 pt-4 text-sm font-semibold text-teal-950 dark:border-teal-800 dark:text-teal-100">
          If you&apos;re struggling, consider talking to your campus guidance
          office or a trusted person.
        </p>
      </section>

      <div className="mt-7 text-center">
        <button onClick={onBack} className="button-primary">Check another student</button>
        <p className="mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Educational use only. Not a diagnosis.
        </p>
      </div>
    </div>
  );
}
