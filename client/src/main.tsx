import { createRoot } from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { measurePageLoad, reportWebVitals } from "./utils/performance";
import "./index.css";

// Initialize performance monitoring
measurePageLoad();
reportWebVitals();

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
