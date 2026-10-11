import { useState } from "react";
import api from "../api/client";

export default function Register({ onLogin, onNavigateToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/api/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password: password,
      });

      const data = response.data;

      if (!data.token) {
        throw new Error("Registration succeeded but no authentication token was returned.");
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
        "Registration failed. Please check your network and try again.";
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
            Protect your platforms from synthetic media with deep neural
            network authenticity analysis and adversarial robustness verification.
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
          <div className="auth-welcome">CREATE AN ACCOUNT</div>
          <h2>Join DeepGuard</h2>
          <p className="auth-subtitle">
            Enter your details to create an account and begin detecting synthetic media.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              placeholder="Dr. Alan Turing"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />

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

            <label htmlFor="password">Password (min 6 characters)</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account?
            <button
              type="button"
              onClick={onNavigateToLogin}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
