import { useState } from "react";
import api from "../api/client";
import RobustnessPanel from "../RobustnessPanel";

function Dashboard({ onAnalysisHistory, onLogout }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [clientError, setClientError] = useState("");

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  })();

  // ================================
  // FILE SELECTION & VALIDATION
  // ================================
  const handleFileChange = (event) => {
    setClientError("");
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setClientError("Unsupported file type. Please select a JPG, JPEG, or PNG image.");
      return;
    }

    // 10MB limit
    if (file.size > 10 * 1024 * 1024) {
      setClientError("Image size exceeds the 10MB limit. Please choose a smaller image.");
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  // ================================
  // IMAGE ANALYSIS
  // ================================
  const handleAnalyze = async () => {
    if (!selectedFile) {
      setClientError("Please select an image first.");
      return;
    }

    setLoading(true);
    setResult(null);
    setClientError("");

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const response = await api.post("/api/analysis/analyze", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("DEEPGUARD RESULT:", response.data);
      setResult(response.data);
    } catch (error) {
      console.error("DEEPGUARD API ERROR:", error);

      let errorMessage = "Something went wrong during analysis.";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.request) {
        errorMessage =
          "Could not connect to the DeepGuard backend. Please verify your connection or try again shortly.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      setResult({
        success: false,
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  // ================================
  // PREDICTION CLASS
  // ================================
  const getPredictionClass = () => {
    if (!result || !result.prediction) {
      return "";
    }

    return result.prediction.toUpperCase() === "REAL"
      ? "prediction-real"
      : "prediction-deepfake";
  };

  return (
    <div className="dashboard">
      {/* ================================= */}
      {/* HEADER */}
      {/* ================================= */}
      <header className="dashboard-header">
        <div>
          <div>
            <h1>DeepGuard</h1>
            <p>AI-Powered Deepfake Detection</p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {storedUser?.name && (
            <span
              style={{
                fontSize: "13px",
                color: "#5b6b88",
                fontWeight: "600",
                marginRight: "4px",
              }}
            >
              👤 {storedUser.name}
            </span>
          )}

          <button
            type="button"
            className="dg-secondary-button"
            onClick={onAnalysisHistory}
          >
            Analysis History
          </button>

          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </header>

      {/* ================================= */}
      {/* MAIN CONTENT */}
      {/* ================================= */}
      <main className="dashboard-main">
        {/* HERO SECTION */}
        <section className="hero-section">
          <h2>Detect AI-Generated Images</h2>
          <p>
            Upload an image and let DeepGuard&apos;s Vision Transformer model analyze
            micro-artifacts, texture consistency, and generative features to determine
            whether the image is authentic or synthesized.
          </p>
        </section>

        {/* UPLOAD CARD */}
        <section className="upload-card">
          <h2>Upload an Image</h2>
          <p className="upload-description">
            Select a JPG, JPEG, or PNG image (up to 10MB) for neural network inference.
          </p>

          {clientError && (
            <div className="auth-error" style={{ marginBottom: "18px" }}>
              {clientError}
            </div>
          )}

          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileChange}
            aria-label="Upload an image"
          />

          {/* IMAGE PREVIEW */}
          {preview && (
            <div className="preview-section">
              <h3>Selected Image</h3>
              <img
                src={preview}
                alt="Selected preview"
                className="image-preview"
              />
              <p>
                <strong>{selectedFile?.name}</strong> (
                {(selectedFile?.size / 1024).toFixed(1)} KB)
              </p>
            </div>
          )}

          {/* ANALYZE BUTTON */}
          <button
            type="button"
            className="analyze-button"
            onClick={handleAnalyze}
            disabled={loading || !selectedFile}
          >
            {loading ? "Analyzing Image..." : "Analyze Image"}
          </button>
        </section>

        {/* RESULT CARD */}
        <section className="result-card">
          <h2>DeepGuard Analysis</h2>

          {/* EMPTY STATE */}
          {!result && !loading && (
            <div className="empty-result">
              <p>
                Your analysis result will appear here after clicking &quot;Analyze Image&quot;.
              </p>
            </div>
          )}

          {/* LOADING STATE */}
          {loading && (
            <div className="empty-result" style={{ flexDirection: "column", gap: "10px" }}>
              <div style={{ fontSize: "24px" }}>⚙️</div>
              <p style={{ fontWeight: "600", color: "#3159e8" }}>
                DeepGuard Vision Transformer is analyzing the image...
              </p>
            </div>
          )}

          {/* SUCCESS RESULT */}
          {result && result.success && (
            <div className="analysis-result">
              {/* DETECTION RESULT */}
              <div className="result-header">
                <p className="result-label">DETECTION RESULT</p>
                <h1 className={getPredictionClass()}>{result.prediction}</h1>
                <p className="confidence">
                  Confidence: <strong>{result.confidence}%</strong>
                </p>
              </div>

              {/* PROBABILITY BREAKDOWN */}
              <div className="probability-section">
                <h3>Prediction Breakdown</h3>

                {/* REAL */}
                <div className="probability-row">
                  <span>Real Image Probability</span>
                  <strong>{result.realProbability}%</strong>
                </div>
                <div className="probability-bar">
                  <div
                    className="real-bar"
                    style={{
                      width: `${Math.min(100, Math.max(0, result.realProbability))}%`,
                    }}
                  />
                </div>

                {/* AI GENERATED */}
                <div className="probability-row">
                  <span>AI-Generated / Deepfake Probability</span>
                  <strong>{result.deepfakeProbability}%</strong>
                </div>
                <div className="probability-bar">
                  <div
                    className="deepfake-bar"
                    style={{
                      width: `${Math.min(100, Math.max(0, result.deepfakeProbability))}%`,
                    }}
                  />
                </div>
              </div>

              {/* IMAGE INFORMATION */}
              <div className="image-information">
                <h3>Image Information</h3>
                <p>
                  <strong>File:</strong> {result.fileName}
                </p>
                <p>
                  <strong>Type:</strong> {result.contentType || "image/jpeg"}
                </p>
                <p>
                  <strong>Analyzed At:</strong>{" "}
                  {result.analyzedAt
                    ? new Date(result.analyzedAt).toLocaleString()
                    : new Date().toLocaleString()}
                </p>
              </div>

              {/* MODEL INFORMATION */}
              <div className="model-information">
                <h3>Model Information</h3>
                <p>
                  <strong>Model:</strong> {result.model || "DeepGuard ViT Deepfake Detector"}
                </p>
                <p>
                  <strong>Status:</strong> Analysis completed & persisted to MySQL history.
                </p>
              </div>
            </div>
          )}

          {/* ERROR RESULT */}
          {result && !result.success && (
            <div className="error-result">
              <h3>Analysis Failed</h3>
              <p>{result.message}</p>
              <button
                type="button"
                onClick={handleAnalyze}
                style={{
                  marginTop: "12px",
                  padding: "8px 16px",
                  background: "#d33232",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "600",
                }}
              >
                Retry Analysis
              </button>
            </div>
          )}
        </section>

        {/* ROBUSTNESS ANALYSIS PANEL */}
        {selectedFile && (
          <RobustnessPanel selectedFile={selectedFile} />
        )}
      </main>
    </div>
  );
}

export default Dashboard;