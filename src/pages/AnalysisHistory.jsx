import { useEffect, useState } from "react";
import axios from "axios";

function AnalysisHistory({ onBackToDashboard, onLogout }) {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================
  // LOAD HISTORY
  // =========================================

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "https://deepguard-backend-a55o.onrender.com/api/analysis/history"
      );

      console.log("ANALYSIS HISTORY:", response.data);

      let data = response.data;

      // Handle different possible backend response formats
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
        "Could not load analysis history. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // LOAD ON PAGE OPEN
  // =========================================

  useEffect(() => {
    loadHistory();
  }, []);

  // =========================================
  // DELETE ANALYSIS
  // =========================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this analysis?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await axios.delete(
        `https://deepguard-backend-a55o.onrender.com/api/analysis/${id}`
      );

      setAnalyses((previous) =>
        previous.filter(
          (analysis) =>
            analysis.id !== id &&
            analysis.analysisId !== id
        )
      );
    } catch (err) {
      console.error("DELETE ERROR:", err);

      alert("Could not delete this analysis.");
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
      return new Date(value).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return value;
    }
  };

  // =========================================
  // GET VALUES SAFELY
  // =========================================

  const getId = (item) => {
    return item.id ?? item.analysisId;
  };

  const getFileName = (item) => {
    return (
      item.fileName ??
      item.filename ??
      item.imageName ??
      "Unknown image"
    );
  };

  const getPrediction = (item) => {
    return (
      item.prediction ??
      item.detection ??
      item.result ??
      "UNKNOWN"
    );
  };

  const getConfidence = (item) => {
    const value =
      item.confidence ??
      item.confidenceScore ??
      0;

    return Number(value).toFixed(1);
  };

  const getRealProbability = (item) => {
    const value =
      item.realProbability ??
      item.realProbabilityScore ??
      0;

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

  const getDate = (item) => {
    return (
      item.createdAt ??
      item.analyzedAt ??
      item.timestamp ??
      item.date
    );
  };

  // =========================================
  // PREDICTION STYLE
  // =========================================

  const isDeepfake = (prediction) => {
    return String(prediction).toUpperCase().includes("DEEPFAKE") ||
      String(prediction).toUpperCase().includes("AI");
  };

  // =========================================
  // LOGOUT
  // =========================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    if (onLogout) {
      onLogout();
    } else {
      window.location.href = "/";
    }
  };

  // =========================================
  // STYLES
  // =========================================

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f5f7fb",
      color: "#17233f",
      fontFamily:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    },

    header: {
      height: "88px",
      background: "#ffffff",
      borderBottom: "1px solid #e5e9f2",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 7%",
      boxSizing: "border-box"
    },

    brand: {
      display: "flex",
      alignItems: "center",
      gap: "16px"
    },

    logo: {
      width: "48px",
      height: "48px",
      borderRadius: "12px",
      background: "#3157d5",
      color: "#ffffff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "24px",
      fontWeight: "800",
      boxShadow: "0 8px 18px rgba(49, 87, 213, 0.20)"
    },

    brandTitle: {
      margin: 0,
      fontSize: "26px",
      fontWeight: "800",
      color: "#17233f"
    },

    brandSubtitle: {
      margin: "3px 0 0",
      fontSize: "14px",
      color: "#6f82a5"
    },

    headerActions: {
      display: "flex",
      gap: "12px",
      alignItems: "center"
    },

    dashboardButton: {
      padding: "12px 20px",
      borderRadius: "12px",
      border: "1px solid #d9e1f5",
      background: "#eef2ff",
      color: "#334bc4",
      fontSize: "14px",
      fontWeight: "700",
      cursor: "pointer"
    },

    logoutButton: {
      padding: "12px 20px",
      borderRadius: "12px",
      border: "1px solid #d9e1f5",
      background: "#ffffff",
      color: "#17233f",
      fontSize: "14px",
      fontWeight: "700",
      cursor: "pointer"
    },

    main: {
      width: "min(1120px, 86%)",
      margin: "0 auto",
      padding: "60px 0 80px"
    },

    eyebrow: {
      color: "#5946d9",
      fontSize: "13px",
      fontWeight: "800",
      letterSpacing: "2px",
      marginBottom: "12px"
    },

    title: {
      margin: 0,
      fontSize: "38px",
      fontWeight: "800",
      color: "#17233f"
    },

    description: {
      marginTop: "12px",
      marginBottom: "28px",
      color: "#65789d",
      fontSize: "16px"
    },

    toolbar: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "25px"
    },

    count: {
      fontSize: "15px",
      color: "#65789d"
    },

    refreshButton: {
      padding: "10px 16px",
      borderRadius: "10px",
      border: "1px solid #d9e1f5",
      background: "#ffffff",
      color: "#24365d",
      fontWeight: "700",
      cursor: "pointer"
    },

    loading: {
      background: "#ffffff",
      border: "1px solid #e1e6f0",
      borderRadius: "18px",
      padding: "45px",
      textAlign: "center",
      color: "#65789d"
    },

    error: {
      background: "#fff5f5",
      border: "1px solid #f0bcbc",
      borderRadius: "18px",
      padding: "25px",
      color: "#b42318"
    },

    empty: {
      background: "#ffffff",
      border: "1px solid #e1e6f0",
      borderRadius: "18px",
      padding: "55px",
      textAlign: "center",
      color: "#65789d"
    },

    card: {
      background: "#ffffff",
      border: "1px solid #e1e6f0",
      borderRadius: "18px",
      padding: "26px",
      marginBottom: "18px",
      boxShadow: "0 8px 25px rgba(30, 50, 90, 0.05)"
    },

    cardTop: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: "20px",
      marginBottom: "20px"
    },

    fileName: {
      margin: 0,
      fontSize: "18px",
      fontWeight: "750",
      color: "#17233f",
      wordBreak: "break-word"
    },

    analysisNumber: {
      marginTop: "6px",
      color: "#8090ad",
      fontSize: "13px"
    },

    badgeReal: {
      padding: "7px 13px",
      borderRadius: "999px",
      background: "#eaf8ef",
      color: "#16803c",
      fontSize: "12px",
      fontWeight: "800"
    },

    badgeDeepfake: {
      padding: "7px 13px",
      borderRadius: "999px",
      background: "#fff0f0",
      color: "#c62828",
      fontSize: "12px",
      fontWeight: "800"
    },

    date: {
      color: "#7586a5",
      fontSize: "13px",
      marginTop: "6px"
    },

    stats: {
      display: "grid",
      gridTemplateColumns:
        "repeat(4, minmax(0, 1fr))",
      gap: "14px",
      marginBottom: "22px"
    },

    stat: {
      background: "#f7f9fd",
      borderRadius: "12px",
      padding: "15px"
    },

    statLabel: {
      display: "block",
      color: "#7a8aa8",
      fontSize: "12px",
      marginBottom: "7px"
    },

    statValue: {
      fontSize: "17px",
      fontWeight: "750",
      color: "#1b2a49"
    },

    probabilitySection: {
      marginTop: "8px",
      marginBottom: "20px"
    },

    probabilityHeader: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: "8px",
      fontSize: "13px",
      color: "#60718f"
    },

    progressBackground: {
      height: "9px",
      background: "#e9edf5",
      borderRadius: "20px",
      overflow: "hidden"
    },

    progressFill: {
      height: "100%",
      background: "#5a4bd8",
      borderRadius: "20px"
    },

    cardBottom: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      borderTop: "1px solid #edf0f5",
      paddingTop: "17px"
    },

    model: {
      color: "#7a8aa8",
      fontSize: "13px"
    },

    deleteButton: {
      padding: "8px 14px",
      borderRadius: "9px",
      border: "1px solid #efc5c5",
      background: "#fff",
      color: "#c62828",
      fontWeight: "700",
      cursor: "pointer"
    }
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div style={styles.page}>

      {/* HEADER */}
      <header style={styles.header}>

        <div style={styles.brand}>

          <div style={styles.logo}>
            D
          </div>

          <div>
            <h1 style={styles.brandTitle}>
              DeepGuard
            </h1>

            <p style={styles.brandSubtitle}>
              AI Image Authenticity Intelligence
            </p>
          </div>

        </div>

        <div style={styles.headerActions}>

          <button
            type="button"
            style={styles.dashboardButton}
            onClick={() => {
              if (onBackToDashboard) {
                onBackToDashboard();
              } else {
                window.location.href = "/";
              }
            }}
          >
            Dashboard
          </button>

          <button
            type="button"
            style={styles.logoutButton}
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </header>


      {/* MAIN */}
      <main style={styles.main}>

        <div style={styles.eyebrow}>
          ANALYSIS HISTORY
        </div>

        <h2 style={styles.title}>
          Previous Analyses
        </h2>

        <p style={styles.description}>
          Review your previous DeepGuard detection results and model predictions.
        </p>


        {/* TOOLBAR */}
        <div style={styles.toolbar}>

          <div style={styles.count}>
            {loading
              ? "Loading analyses..."
              : `${analyses.length} analyses recorded`}
          </div>

          <button
            type="button"
            style={styles.refreshButton}
            onClick={loadHistory}
          >
            ↻ Refresh
          </button>

        </div>


        {/* LOADING */}
        {loading && (
          <div style={styles.loading}>
            Loading your analysis history...
          </div>
        )}


        {/* ERROR */}
        {!loading && error && (
          <div style={styles.error}>
            {error}
          </div>
        )}


        {/* EMPTY */}
        {!loading &&
          !error &&
          analyses.length === 0 && (
            <div style={styles.empty}>
              <h3>
                No analyses yet
              </h3>

              <p>
                Upload an image from the Dashboard to create your first analysis.
              </p>
            </div>
          )}


        {/* ANALYSIS CARDS */}
        {!loading &&
          !error &&
          analyses.map((analysis, index) => {

            const id = getId(analysis);
            const prediction = getPrediction(analysis);
            const confidence = getConfidence(analysis);
            const realProbability =
              getRealProbability(analysis);
            const deepfakeProbability =
              getDeepfakeProbability(analysis);

            const deepfake =
              isDeepfake(prediction);

            return (
              <div
                key={id ?? index}
                style={styles.card}
              >

                {/* CARD TOP */}
                <div style={styles.cardTop}>

                  <div>

                    <h3 style={styles.fileName}>
                      {getFileName(analysis)}
                    </h3>

                    <div style={styles.analysisNumber}>
                      Analysis #{analyses.length - index}
                    </div>

                    <div style={styles.date}>
                      {formatDate(getDate(analysis))}
                    </div>

                  </div>

                  <div
                    style={
                      deepfake
                        ? styles.badgeDeepfake
                        : styles.badgeReal
                    }
                  >
                    {deepfake
                      ? "AI-GENERATED"
                      : "REAL"}
                  </div>

                </div>


                {/* STATS */}
                <div style={styles.stats}>

                  <div style={styles.stat}>
                    <span style={styles.statLabel}>
                      Detection
                    </span>

                    <span style={styles.statValue}>
                      {prediction}
                    </span>
                  </div>

                  <div style={styles.stat}>
                    <span style={styles.statLabel}>
                      Confidence
                    </span>

                    <span style={styles.statValue}>
                      {confidence}%
                    </span>
                  </div>

                  <div style={styles.stat}>
                    <span style={styles.statLabel}>
                      Real Probability
                    </span>

                    <span style={styles.statValue}>
                      {realProbability}%
                    </span>
                  </div>

                  <div style={styles.stat}>
                    <span style={styles.statLabel}>
                      AI Probability
                    </span>

                    <span style={styles.statValue}>
                      {deepfakeProbability}%
                    </span>
                  </div>

                </div>


                {/* PROBABILITY */}
                <div style={styles.probabilitySection}>

                  <div style={styles.probabilityHeader}>

                    <span>
                      AI-generated probability
                    </span>

                    <strong>
                      {deepfakeProbability}%
                    </strong>

                  </div>

                  <div style={styles.progressBackground}>

                    <div
                      style={{
                        ...styles.progressFill,
                        width: `${Math.min(
                          100,
                          Math.max(
                            0,
                            Number(deepfakeProbability)
                          )
                        )}%`
                      }}
                    />

                  </div>

                </div>


                {/* CARD BOTTOM */}
                <div style={styles.cardBottom}>

                  <div style={styles.model}>
                    Model:{" "}
                    {analysis.model ??
                      "DeepGuard ViT Deepfake Detector"}
                  </div>

                  {id !== undefined &&
                    id !== null && (
                      <button
                        type="button"
                        style={styles.deleteButton}
                        onClick={() =>
                          handleDelete(id)
                        }
                      >
                        Delete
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