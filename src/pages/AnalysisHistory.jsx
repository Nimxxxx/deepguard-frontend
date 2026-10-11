import { useEffect, useState, useCallback } from "react";
import api from "../api/client";

function AnalysisHistory({ onBackToDashboard, onLogout }) {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // =========================================
  // FETCH HISTORY FUNCTION
  // =========================================
  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/api/analysis/history");
      console.log("ANALYSIS HISTORY:", response.data);

      let data = response.data;

      if (Array.isArray(data)) {
        setAnalyses(data);
      } else if (data && Array.isArray(data.analyses)) {
        setAnalyses(data.analyses);
      } else if (data && Array.isArray(data.data)) {
        setAnalyses(data.data);
      } else {
        setAnalyses([]);
      }
    } catch (err) {
      console.error("HISTORY ERROR:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not load analysis history. Please ensure the backend is reachable."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;

    api
      .get("/api/analysis/history")
      .then((response) => {
        if (!isCurrent) return;
        let data = response.data;
        if (Array.isArray(data)) {
          setAnalyses(data);
        } else if (data && Array.isArray(data.analyses)) {
          setAnalyses(data.analyses);
        } else if (data && Array.isArray(data.data)) {
          setAnalyses(data.data);
        } else {
          setAnalyses([]);
        }
      })
      .catch((err) => {
        if (!isCurrent) return;
        setError(
          err.response?.data?.message ||
          err.message ||
          "Could not load analysis history. Please ensure the backend is reachable."
        );
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  // =========================================
  // DELETE ANALYSIS
  // =========================================
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this analysis record?"
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);

    try {
      await api.delete(`/api/analysis/history/${id}`);

      setAnalyses((previous) =>
        previous.filter(
          (analysis) =>
            analysis.id !== id && analysis.analysisId !== id
        )
      );
    } catch (err) {
      console.error("DELETE ERROR:", err);
      alert(
        err.response?.data?.message ||
        "Could not delete this analysis record. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =========================================
  // FORMAT DATE
  // =========================================
  const formatDate = (value) => {
    if (!value) {
      return "Date unavailable";
    }

    try {
      return new Date(value).toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(value);
    }
  };

  const getId = (item) => item.id ?? item.analysisId;
  const getFileName = (item) =>
    item.fileName ?? item.filename ?? item.imageName ?? "Unknown image";
  const getPrediction = (item) =>
    item.prediction ?? item.detection ?? item.result ?? "UNKNOWN";
  const getConfidence = (item) => {
    const value = item.confidence ?? item.confidenceScore ?? 0;
    return Number(value).toFixed(1);
  };
  const getRealProbability = (item) => {
    const value = item.realProbability ?? item.realProbabilityScore ?? 0;
    return Number(value).toFixed(1);
  };
  const getDeepfakeProbability = (item) => {
    const value =
      item.deepfakeProbability ??
      item.aiProbability ??
      item.aiGeneratedProbability ??
      0;
    return Number(value).toFixed(1);
  };
  const getDate = (item) =>
    item.analyzedAt ?? item.createdAt ?? item.timestamp ?? item.date;

  const isDeepfake = (prediction) => {
    const str = String(prediction).toUpperCase();
    return str.includes("DEEPFAKE") || str.includes("AI");
  };

  return (
    <div className="dg-history-page">
      {/* HEADER */}
      <header className="dg-header">
        <div className="dg-brand">
          <div className="dg-logo">D</div>
          <div>
            <h1 className="dg-brand-title">DeepGuard</h1>
            <p className="dg-brand-subtitle">AI Authenticity Intelligence</p>
          </div>
        </div>

        <div className="dg-header-actions">
          <button
            type="button"
            className="dg-secondary-button"
            onClick={onBackToDashboard}
          >
            ← Back to Dashboard
          </button>

          <button
            type="button"
            className="dg-outline-button"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="dg-history-content">
        <div className="dg-section-label">ANALYSIS ARCHIVE</div>

        <div className="dg-history-title-row">
          <div>
            <h2 className="dg-history-title">Previous Analyses</h2>
            <p className="dg-history-description">
              Review your persistent image detection history, model predictions, and probability distributions.
            </p>
          </div>

          <button
            type="button"
            className="dg-refresh-button"
            onClick={fetchHistory}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {/* COUNTER */}
        <div className="dg-history-count">
          <span>Total Records:</span>
          <strong>{analyses.length}</strong>
        </div>

        {/* LOADING */}
        {loading && (
          <div
            style={{
              padding: "50px",
              background: "#ffffff",
              borderRadius: "18px",
              textAlign: "center",
              border: "1px solid #e1e6f0",
              color: "#3159e8",
              fontWeight: "600",
            }}
          >
            Retrieving persistent records from MySQL...
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div
            style={{
              padding: "24px",
              background: "#fff0f0",
              border: "1px solid #ffd0d0",
              borderRadius: "16px",
              color: "#c62828",
              marginBottom: "20px",
            }}
          >
            <strong>Error Loading History:</strong> {error}
            <div style={{ marginTop: "12px" }}>
              <button
                type="button"
                className="dg-refresh-button"
                onClick={fetchHistory}
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && analyses.length === 0 && (
          <div
            style={{
              padding: "60px",
              background: "#ffffff",
              border: "1px dashed #d1d9e7",
              borderRadius: "20px",
              textAlign: "center",
              color: "#6b7a99",
            }}
          >
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>📂</div>
            <h3 style={{ margin: "0 0 8px", color: "#14213d" }}>
              No analyses recorded yet
            </h3>
            <p style={{ margin: 0, fontSize: "14px" }}>
              Upload and analyze an image on the Dashboard to create your first persistent record.
            </p>
            <button
              type="button"
              className="dg-secondary-button"
              style={{ marginTop: "20px" }}
              onClick={onBackToDashboard}
            >
              Go to Dashboard
            </button>
          </div>
        )}

        {/* LIST OF ANALYSES */}
        {!loading &&
          !error &&
          analyses.map((analysis, index) => {
            const id = getId(analysis);
            const prediction = getPrediction(analysis);
            const confidence = getConfidence(analysis);
            const realProbability = getRealProbability(analysis);
            const deepfakeProbability = getDeepfakeProbability(analysis);
            const deepfake = isDeepfake(prediction);

            return (
              <div key={id ?? index} className="dg-history-card">
                {/* CARD HEADER */}
                <div className="dg-history-card-header">
                  <div className="dg-history-file">
                    <div className="dg-history-file-icon">IMG</div>
                    <div>
                      <h3 className="dg-history-file-name">
                        {getFileName(analysis)}
                      </h3>
                      <div className="dg-history-number">
                        Analysis #{analyses.length - index}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`dg-result-badge ${
                      deepfake ? "ai" : "real"
                    }`}
                  >
                    {deepfake ? "AI-GENERATED / DEEPFAKE" : "REAL IMAGE"}
                  </div>
                </div>

                {/* DATE */}
                <div className="dg-history-date">
                  Analyzed on: {formatDate(getDate(analysis))}
                </div>

                {/* METRICS */}
                <div className="dg-history-metrics">
                  <div className="dg-history-metric">
                    <div className="dg-history-metric-label">Prediction</div>
                    <div
                      className={`dg-history-metric-value ${
                        deepfake ? "danger" : "success"
                      }`}
                    >
                      {prediction}
                    </div>
                  </div>

                  <div className="dg-history-metric">
                    <div className="dg-history-metric-label">Confidence</div>
                    <div className="dg-history-metric-value">
                      {confidence}%
                    </div>
                  </div>

                  <div className="dg-history-metric">
                    <div className="dg-history-metric-label">Real Probability</div>
                    <div className="dg-history-metric-value success">
                      {realProbability}%
                    </div>
                  </div>

                  <div className="dg-history-metric">
                    <div className="dg-history-metric-label">AI Probability</div>
                    <div className="dg-history-metric-value danger">
                      {deepfakeProbability}%
                    </div>
                  </div>
                </div>

                {/* PROGRESS BAR */}
                <div className="dg-history-progress">
                  <div className="probability-row">
                    <span>Synthetic Media Probability</span>
                    <strong>{deepfakeProbability}%</strong>
                  </div>
                  <div className="probability-bar">
                    <div
                      className="deepfake-bar"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, Number(deepfakeProbability))
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                {/* CARD FOOTER */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: "20px",
                    paddingTop: "16px",
                    borderTop: "1px solid #edf0f5",
                    fontSize: "13px",
                    color: "#8390a7",
                  }}
                >
                  <div>
                    Model: {analysis.model || "DeepGuard ViT Deepfake Detector"}
                  </div>

                  {id !== undefined && id !== null && (
                    <button
                      type="button"
                      disabled={deletingId === id}
                      onClick={() => handleDelete(id)}
                      style={{
                        padding: "7px 14px",
                        border: "1px solid #fecaca",
                        borderRadius: "8px",
                        background: "#fff",
                        color: "#dc2626",
                        fontWeight: "700",
                        fontSize: "12px",
                        cursor: deletingId === id ? "not-allowed" : "pointer",
                      }}
                    >
                      {deletingId === id ? "Deleting..." : "Delete Record"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
      </main>
    </div>
  );
}

export default AnalysisHistory;