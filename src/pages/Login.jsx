import { useState } from "react";
import api from "../api/client";

export default function Login({ onLogin, onNavigateToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", {
        email: email.trim(),
        password: password,
      });

      const data = response.data;

      if (!data.token) {
        throw new Error("The server did not return a valid login token.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          name: data.name,
          email: data.email,
          role: data.role,
        })
      );

      if (onLogin) {
        onLogin();
      }
    } catch (err) {
      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Login failed. Please check your credentials and try again.";
      setError(backendMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left Branding Panel */}
        <div className="auth-brand">
          <div className="auth-logo">D</div>
          <h1>DeepGuard</h1>
          <h2>Robustness-Aware AI & Deepfake Detection</h2>
          <p>
            An advanced verification framework powered by Vision Transformers to
            identify generated and manipulated imagery with adversarial robustness testing.
          </p>

          <div className="auth-features">
            <div>✓ Vision Transformer Architecture</div>
            <div>✓ Multi-Perturbation Robustness Checks</div>
            <div>✓ Real-time Authenticity Probability Scores</div>
            <div>✓ User History & Persistence</div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="auth-form-section">
          <div className="auth-welcome">WELCOME BACK</div>
          <h2>Sign In to DeepGuard</h2>
          <p className="auth-subtitle">
            Enter your credentials to access the image analysis dashboard.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="auth-switch">
            Don&apos;t have an account?
            <button
              type="button"
              onClick={onNavigateToRegister}
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
