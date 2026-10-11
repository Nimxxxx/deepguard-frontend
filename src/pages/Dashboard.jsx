import { useState } from "react";
import axios from "axios";

function Dashboard({ onLogout }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // ================================
  // OPEN ANALYSIS HISTORY
  // ================================
  const handleAnalysisHistory = () => {
    window.location.href = "/analysis-history";
  };

  // ================================
  // LOGOUT
  // ================================
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    if (onLogout) {
      onLogout();
    } else {
      window.location.reload();
    }
  };

  // ================================
  // FILE SELECTION
  // ================================
  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) {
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
      alert("Please select an image first.");
      return;
    }

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const response = await axios.post(
        "https://deepguard-backend-a55o.onrender.com/api/analysis/analyze",
        formData
      );

      console.log("DEEPGUARD RESULT:", response.data);

      setResult(response.data);
    } catch (error) {
      console.error("DEEPGUARD API ERROR:", error);

      let errorMessage = "Something went wrong.";

      if (error.response) {
        errorMessage =
          "Backend error: " +
          error.response.status +
          " - " +
          JSON.stringify(error.response.data);
      } else if (error.request) {
        errorMessage =
          "Could not connect to the DeepGuard backend.";
      } else {
        errorMessage =
          "Request error: " + error.message;
      }

      setResult({
        success: false,
        message: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  // ================================
  // PREDICTION COLOR
  // ================================
  const getPredictionClass = () => {
    if (!result || !result.prediction) {
      return "";
    }

    return result.prediction === "REAL"
      ? "prediction-real"
      : "prediction-deepfake";
  };

  return (
    <div className="dashboard">

      {/* ================================= */}
      {/* HEADER */}
      {/* ================================= */}

      <header className="dashboard-header">

        <div className="dashboard-brand">

          <div className="brand-logo">
            D
          </div>

          <div>
            <h1>DeepGuard</h1>
            <p>AI-Powered Deepfake Detection</p>
          </div>

        </div>

        <div className="dashboard-header-actions">

          {/* ANALYSIS HISTORY */}

          <button
            type="button"
            className="analysis-history-button"
            onClick={handleAnalysisHistory}
          >
            Analysis History
          </button>

          {/* LOGOUT */}

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </header>


      {/* ================================= */}
      {/* MAIN */}
      {/* ================================= */}

      <main className="dashboard-main">

        {/* ================================= */}
        {/* HERO */}
        {/* ================================= */}

        <section className="hero-section">

          <p className="hero-label">
            AI-POWERED DETECTION
          </p>

          <h2>
            Detect AI-Generated Images
          </h2>

          <p>
            Upload an image and let DeepGuard
            analyze whether it is real or
            AI-generated.
          </p>

        </section>


        {/* ================================= */}
        {/* UPLOAD CARD */}
        {/* ================================= */}

        <section className="upload-card">

          <h2>
            Upload an Image
          </h2>

          <p className="upload-description">
            Select a JPG, JPEG or PNG image for analysis.
          </p>


          {/* FILE INPUT */}

          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            onChange={handleFileChange}
          />


          {/* IMAGE PREVIEW */}

          {preview && (
            <div className="preview-section">

              <h3>
                Selected Image
              </h3>

              <img
                src={preview}
                alt="Selected"
                className="image-preview"
              />

              <p>
                {selectedFile?.name}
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
            {loading
              ? "Analyzing..."
              : "Analyze Image"}
          </button>

        </section>


        {/* ================================= */}
        {/* RESULT CARD */}
        {/* ================================= */}

        <section className="result-card">

          <h2>
            DeepGuard Analysis
          </h2>


          {/* EMPTY STATE */}

          {!result && (
            <div className="empty-result">

              <p>
                Your analysis result will appear here.
              </p>

            </div>
          )}


          {/* SUCCESS RESULT */}

          {result && result.success && (

            <div className="analysis-result">


              {/* DETECTION RESULT */}

              <div className="result-header">

                <p className="result-label">
                  DETECTION RESULT
                </p>

                <h1 className={getPredictionClass()}>
                  {result.prediction}
                </h1>

                <p className="confidence">
                  Confidence:{" "}
                  <strong>
                    {result.confidence}%
                  </strong>
                </p>

              </div>


              {/* PROBABILITY BREAKDOWN */}

              <div className="probability-section">

                <h3>
                  Prediction Breakdown
                </h3>


                {/* REAL */}

                <div className="probability-row">

                  <span>
                    Real
                  </span>

                  <strong>
                    {result.realProbability}%
                  </strong>

                </div>

                <div className="probability-bar">

                  <div
                    className="real-bar"
                    style={{
                      width: `${result.realProbability}%`
                    }}
                  />

                </div>


                {/* AI GENERATED */}

                <div className="probability-row">

                  <span>
                    AI-Generated
                  </span>

                  <strong>
                    {result.deepfakeProbability}%
                  </strong>

                </div>

                <div className="probability-bar">

                  <div
                    className="deepfake-bar"
                    style={{
                      width: `${result.deepfakeProbability}%`
                    }}
                  />

                </div>

              </div>


              {/* IMAGE INFORMATION */}

              <div className="image-information">

                <h3>
                  Image Information
                </h3>

                <p>
                  <strong>
                    File:
                  </strong>{" "}
                  {result.fileName}
                </p>

                <p>
                  <strong>
                    Type:
                  </strong>{" "}
                  {result.contentType}
                </p>

              </div>


              {/* MODEL INFORMATION */}

              <div className="model-information">

                <h3>
                  Model Information
                </h3>

                <p>
                  <strong>
                    Model:
                  </strong>{" "}
                  {result.model}
                </p>

                <p>
                  <strong>
                    Status:
                  </strong>{" "}
                  Analysis completed successfully
                </p>

              </div>

            </div>

          )}


          {/* ERROR RESULT */}

          {result && !result.success && (

            <div className="error-result">

              <h3>
                Analysis Failed
              </h3>

              <p>
                {result.message}
              </p>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default Dashboard;