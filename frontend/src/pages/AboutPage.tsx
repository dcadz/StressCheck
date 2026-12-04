const metrics = [
  ["Accuracy", "72.5%"],
  ["Macro F1", "0.729"],
  ["Macro Precision", "0.741"],
  ["Macro Recall", "0.721"],
  ["Macro ROC-AUC", "0.870"],
];

const models = [
  ["Logistic Regression (selected)", "0.7027", "72.5%", "0.7288", "0.8697"],
  ["Hybrid Stacking (LR + RF + GB)", "0.6947", "69.6%", "0.6997", "0.8662"],
  ["Gradient Boosting", "0.6602", "67.7%", "0.6795", "0.8428"],
  ["Random Forest", "0.6550", "62.3%", "0.6217", "0.8182"],
];

const importance = [
  ["Sleep hours", 0.163],
  ["Deadlines this week", 0.145],
  ["Financial worry", 0.138],
  ["Resting heart rate", 0.083],
  ["Social support", 0.079],
  ["Weekly exercise", 0.061],
  ["Current GWA", 0.052],
  ["Daily screen time", 0.048],
  ["Units enrolled", 0.032],
  ["Caffeine intake", 0.017],
  ["Age", 0.009],
  ["Sex", 0.004],
] as const;

export function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <span className="eyebrow">Transparent by design</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          About the model
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
          How this classroom model was built, evaluated, and where its limits are.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <InfoCard title="What is StressCheck?">
          It predicts stress level (Low / Moderate / High) using 12 inputs about
          academics, habits, and wellbeing.
        </InfoCard>
        <InfoCard title="The algorithm">
          Multinomial Logistic Regression (tuned, C = 1.0). Chosen after
          comparing four models using 5-fold cross-validation and a held-out
          test set.
        </InfoCard>
        <InfoCard title="Dataset" wide>
          S5 Student Stress Level: synthetic dataset, 2,200 students × 14
          columns, Western Visayas context, provided by the course instructor.
          Because the data is synthetic, results are not real-world facts.
        </InfoCard>
      </div>

      <section className="card mt-6 p-5 sm:p-8">
        <h2 className="section-title">Performance on held-out test set <span className="font-normal text-slate-500 dark:text-slate-400">(440 students)</span></h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {metrics.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-indigo-50 p-4 dark:bg-indigo-950/60">
              <p className="text-xs font-bold tracking-wide text-indigo-600 uppercase dark:text-indigo-300">{label}</p>
              <p className="mt-2 text-2xl font-extrabold text-indigo-950 dark:text-white">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card mt-6 overflow-hidden">
        <div className="p-5 sm:p-8"><h2 className="section-title">Model comparison</h2></div>
        <DataTable
          headers={["Model", "CV Macro F1", "Test Accuracy", "Macro F1", "ROC-AUC"]}
          rows={models}
          selectedRow={0}
        />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="card overflow-hidden">
          <div className="p-5 sm:p-8"><h2 className="section-title">Per-class results</h2></div>
          <DataTable
            headers={["Class", "Precision", "Recall", "F1"]}
            rows={[
              ["Low", "0.807", "0.760", "0.783"],
              ["Moderate", "0.641", "0.722", "0.679"],
              ["High", "0.773", "0.682", "0.725"],
            ]}
          />
        </section>
        <section className="card p-5 sm:p-8">
          <h2 className="section-title">What matters most</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Relative feature importance in the selected model.</p>
          <div className="mt-6 space-y-3">
            {importance.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 text-xs sm:grid-cols-[10rem_1fr_3rem] sm:text-sm">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{label}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-teal-500" style={{ width: `${(value / 0.163) * 100}%` }} />
                </div>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{value.toFixed(3)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <InfoCard title="Limitations">
          <ul className="space-y-2">
            <li>• Trained on synthetic data.</li>
            <li>• Moderate is the hardest class.</li>
            <li>• Almost all mistakes are between neighboring levels (e.g., Low vs Moderate).</li>
            <li>• It cannot account for personal circumstances.</li>
            <li>• It is not a diagnostic tool.</li>
          </ul>
        </InfoCard>
        <InfoCard title="Privacy and responsible use">
          <p>Your answers are used only to produce a prediction and are not stored.</p>
          <p className="mt-3 font-semibold text-slate-800 dark:text-slate-100">
            This tool should not be used to judge or label real students.
          </p>
        </InfoCard>
      </div>
    </div>
  );
}

function InfoCard({
  title,
  children,
  wide = false,
}: {
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <section className={`card p-6 sm:p-8 ${wide ? "md:col-span-2" : ""}`}>
      <h2 className="section-title">{title}</h2>
      <div className="mt-3 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">{children}</div>
    </section>
  );
}

function DataTable({
  headers,
  rows,
  selectedRow,
}: {
  headers: string[];
  rows: string[][];
  selectedRow?: number;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase dark:bg-slate-800/70 dark:text-slate-400">
          <tr>{headers.map((header) => <th key={header} className="px-5 py-3 font-bold first:sm:pl-8">{header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((row, rowIndex) => (
            <tr key={row[0]} className={rowIndex === selectedRow ? "bg-indigo-50 font-bold text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-100" : ""}>
              {row.map((cell, cellIndex) => <td key={cellIndex} className="px-5 py-4 first:font-semibold first:sm:pl-8">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
