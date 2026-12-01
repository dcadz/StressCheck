import { useEffect, useState } from "react";
import { Layout } from "./components/Layout";
import { AboutPage } from "./pages/AboutPage";
import { PredictPage } from "./pages/PredictPage";
import { ResultPage } from "./pages/ResultPage";
import type { PredictResponse, StressPayload } from "./api";

type Route = "/" | "/about" | "/result";

const getRoute = (): Route => {
  if (window.location.pathname === "/about") return "/about";
  if (window.location.pathname === "/result") return "/result";
  return "/";
};

export default function App() {
  const [route, setRoute] = useState<Route>(getRoute);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [submittedValues, setSubmittedValues] = useState<StressPayload | null>(
    null,
  );

  useEffect(() => {
    const handlePopState = () => setRoute(getRoute());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (nextRoute: Route) => {
    window.history.pushState({}, "", nextRoute);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSuccess = (
    nextResult: PredictResponse,
    values: StressPayload,
  ) => {
    setResult(nextResult);
    setSubmittedValues(values);
    navigate("/result");
  };

  return (
    <Layout route={route} navigate={navigate}>
      {route === "/about" ? (
        <AboutPage />
      ) : route === "/result" && result ? (
        <ResultPage result={result} onBack={() => navigate("/")} />
      ) : (
        <PredictPage
          initialValues={submittedValues}
          onSuccess={handleSuccess}
        />
      )}
    </Layout>
  );
}
