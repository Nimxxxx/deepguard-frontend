import { useEffect, useState } from "react";

import Dashboard from "./pages/Dashboard";
import AnalysisHistory from "./pages/AnalysisHistory";

import "./App.css";

function App() {
  // Check which page the browser is currently on
  const getCurrentPage = () => {
    if (window.location.pathname === "/analysis-history") {
      return "history";
    }

    return "dashboard";
  };

  const [page, setPage] = useState(getCurrentPage);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setPage(getCurrentPage());
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // ================================
  // OPEN ANALYSIS HISTORY
  // ================================
  const handleOpenHistory = () => {
    window.history.pushState(
      {},
      "",
      "/analysis-history"
    );

    setPage("history");
  };

  // ================================
  // BACK TO DASHBOARD
  // ================================
  const handleBackToDashboard = () => {
    window.history.pushState(
      {},
      "",
      "/"
    );

    setPage("dashboard");
  };

  // ================================
  // LOGOUT
  // ================================
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/";
  };

  // ================================
  // ANALYSIS HISTORY PAGE
  // ================================
  if (page === "history") {
    return (
      <AnalysisHistory
        onBackToDashboard={handleBackToDashboard}
        onLogout={handleLogout}
      />
    );
  }

  // ================================
  // DASHBOARD PAGE
  // ================================
  return (
    <Dashboard
      onAnalysisHistory={handleOpenHistory}
      onLogout={handleLogout}
    />
  );
}

export default App;