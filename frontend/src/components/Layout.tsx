import { useEffect, useState, type ReactNode } from "react";
import { BrainIcon, MoonIcon, SunIcon } from "./Icons";

type Route = "/" | "/about" | "/result";

export function Layout({
  route,
  navigate,
  children,
}: {
  route: Route;
  navigate: (route: Route) => void;
  children: ReactNode;
}) {
  const [dark, setDark] = useState(
    () =>
      localStorage.getItem("stresscheck-theme") === "dark" ||
      (!localStorage.getItem("stresscheck-theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches),
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("stresscheck-theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <div className="min-h-screen bg-[#f8f8f5] text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            className="focus-ring flex items-center gap-2 rounded-lg text-lg font-extrabold tracking-tight text-indigo-700 dark:text-indigo-300"
            onClick={() => navigate("/")}
          >
            <span className="grid size-9 place-items-center rounded-xl bg-indigo-100 dark:bg-indigo-950">
              <BrainIcon className="size-5" />
            </span>
            StressCheck
          </button>
          <nav className="flex items-center gap-1 sm:gap-3" aria-label="Main navigation">
            <button
              onClick={() => navigate("/")}
              className={`nav-link ${route === "/" || route === "/result" ? "nav-link-active" : ""}`}
            >
              Predict
            </button>
            <button
              onClick={() => navigate("/about")}
              className={`nav-link ${route === "/about" ? "nav-link-active" : ""}`}
            >
              <span className="hidden sm:inline">About the Model</span>
              <span className="sm:hidden">About</span>
            </button>
            <button
              onClick={() => setDark((current) => !current)}
              className="focus-ring ml-1 grid size-10 place-items-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
            </button>
          </nav>
        </div>
      </header>

      <div className="border-b border-amber-400 bg-amber-200 text-slate-950 dark:border-amber-500 dark:bg-amber-300 dark:text-slate-950">
        <p className="mx-auto max-w-6xl px-4 py-3 text-center text-[13px] leading-relaxed font-bold sm:px-6 sm:text-[15px]">
          Synthetic data • For educational purposes only. This is not a medical
          or psychological diagnosis and must not be used for real academic,
          medical, or personal decisions.
        </p>
      </div>

      <main>{children}</main>
      <footer className="mt-16 border-t border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        ISAT-U CCI · CS 105 Machine Learning Final Project · Synthetic dataset
        (Western Visayas context)
      </footer>
    </div>
  );
}
