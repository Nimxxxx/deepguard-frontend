import { useEffect, useState, useCallback } from "react";
import Dashboard from "./pages/Dashboard";
import AnalysisHistory from "./pages/AnalysisHistory";
import Login from "./pages/Login";
import Register from "./pages/Register";
import "./App.css";

// Check whether a JWT token is structurally valid and not expired
function isTokenValid(token) {
  if (!token) return false;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return false; // Token expired
    }
    return true;
  } catch {
    return false;
  }
}

function App() {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem("token");
    if (stored && isTokenValid(stored)) {
      return stored;
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return null;
  });

  const getPageFromPath = (path, authenticated) => {
    if (!authenticated) {
      return path === "/register" ? "register" : "login";
    }
    if (path === "/analysis-history") {
      return "history";
    }
    return "dashboard";
  };

  const [page, setPage] = useState(() =>
    getPageFromPath(window.location.pathname, Boolean(token))
  );

  const navigateTo = useCallback(
    (path) => {
      window.history.pushState({}, "", path);
      setPage(getPageFromPath(path, Boolean(token)));
    },
    [token]
  );

  // Handle browser back and forward button clicks
  useEffect(() => {
    const handlePopState = () => {
      setPage(getPageFromPath(window.location.pathname, Boolean(token)));
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [token]);

  // Handle global 401 session expiration event
  useEffect(() => {
    const handleSessionExpired = () => {
      setToken(null);
      navigateTo("/login");
    };

    window.addEventListener("deepguard_session_expired", handleSessionExpired);
    return () =>
      window.removeEventListener(
        "deepguard_session_expired",
        handleSessionExpired
      );
  }, [navigateTo]);

  // Handle login or registration success
  const handleLogin = () => {
    const stored = localStorage.getItem("token");
    setToken(stored);
    window.history.pushState({}, "", "/");
    setPage("dashboard");
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    window.history.pushState({}, "", "/login");
    setPage("login");
  };

  // Unauthenticated routing
  if (!token) {
    if (page === "register") {
      return (
        <Register
          onLogin={handleLogin}
          onNavigateToLogin={() => navigateTo("/login")}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onNavigateToRegister={() => navigateTo("/register")}
      />
    );
  }

  // Authenticated routing
  if (page === "history") {
    return (
      <AnalysisHistory
        onBackToDashboard={() => navigateTo("/")}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <Dashboard
      onAnalysisHistory={() => navigateTo("/analysis-history")}
      onLogout={handleLogout}
    />
  );
}

export default App;
