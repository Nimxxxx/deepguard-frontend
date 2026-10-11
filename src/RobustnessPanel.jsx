import { useState } from "react";
import axios from "axios";

function RobustnessPanel({ selectedFile }) {

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);


  const runRobustnessTest = async () => {

    if (!selectedFile) {
      alert("Please upload and select an image first.");
      return;
    }

    setLoading(true);
    setData(null);
    setError(null);


    const formData = new FormData();

    formData.append(
      "image",
      selectedFile
    );


    try {

      const response = await axios.post(
          "https://deepguard-backend-a55o.onrender.com/api/analysis/robustness-test",
        formData
      );


      console.log(
        "ROBUSTNESS RESULT:",
        response.data
      );


      if (response.data.success) {

        setData(response.data);

      } else {

        setError(
          response.data.message ||
          "Robustness testing failed."
        );
      }


    } catch (err) {

      console.error(
        "ROBUSTNESS ERROR:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Could not connect to the DeepGuard backend."
      );

    } finally {

      setLoading(false);

    }
  };


  /*
   * Convert backend object into array
   */

  const getTests = () => {

    if (!data?.tests) {
      return [];
    }

    return Object.entries(
      data.tests
    ).map(([name, result]) => ({
      name,
      ...result
    }));
  };


  const tests = getTests();


  /*
   * Calculate stability.
   *
   * A test is considered stable when
   * its prediction matches the original.
   */

  const calculateStability = () => {

    if (tests.length === 0) {
      return 0;
    }


    const original =
      tests[0]?.prediction;


    const matching =
      tests.filter(
        test =>
          test.prediction === original
      ).length;


    return Math.round(
      (matching / tests.length) * 100
    );
  };


  const stability =
    calculateStability();


  const getStabilityLabel = () => {

    if (stability >= 80) {
      return "Highly Stable";
    }

    if (stability >= 60) {
      return "Moderately Stable";
    }

    return "Low Stability";
  };


  const getStabilityColor = () => {

    if (stability >= 80) {
      return "#15803d";
    }

    if (stability >= 60) {
      return "#ca8a04";
    }

    return "#dc2626";
  };


  return (

    <section
      style={{
        marginTop: "28px",
        background: "#ffffff",
        border: "1px solid #e5eaf1",
        borderRadius: "22px",
        padding: "32px",
        boxShadow:
          "0 12px 35px rgba(15,23,42,.055)"
      }}
    >


      {/* HEADER */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "20px",
          marginBottom: "25px"
        }}
      >

        <div>

          <div
            style={{
              fontSize: "11px",
              fontWeight: "800",
              letterSpacing: "2px",
              color: "#2563eb",
              marginBottom: "8px"
            }}
          >
            ROBUSTNESS TESTING
          </div>


          <h2
            style={{
              margin: 0,
              fontSize: "24px",
              color: "#172033"
            }}
          >
            How stable is the detection?
          </h2>


          <p
            style={{
              margin: "8px 0 0",
              color: "#64748b",
              fontSize: "14px",
              lineHeight: "1.6",
              maxWidth: "650px"
            }}
          >
            DeepGuard applies controlled image
            transformations and checks whether
            the AI detection remains consistent.
          </p>

        </div>


        <button
          onClick={runRobustnessTest}
          disabled={
            loading ||
            !selectedFile
          }
          style={{
            flexShrink: 0,
            padding: "13px 20px",
            border: "none",
            borderRadius: "10px",
            background:
              "linear-gradient(135deg,#2563eb,#4f46e5)",
            color: "white",
            fontSize: "14px",
            fontWeight: "700",
            cursor:
              loading || !selectedFile
                ? "not-allowed"
                : "pointer",
            opacity:
              loading || !selectedFile
                ? 0.5
                : 1,
            boxShadow:
              "0 8px 20px rgba(37,99,235,.20)"
          }}
        >

          {loading
            ? "Testing..."
            : "Run Robustness Test →"}

        </button>

      </div>


      {/* INFO WHEN NO RESULT */}

      {!data && !loading && !error && (

        <div
          style={{
            padding: "35px",
            borderRadius: "16px",
            background: "#f8fafc",
            border: "2px dashed #e2e8f0",
            textAlign: "center",
            color: "#94a3b8"
          }}
        >

          <div
            style={{
              fontSize: "36px",
              marginBottom: "10px"
            }}
          >
            ◈
          </div>

          <strong
            style={{
              display: "block",
              color: "#475569",
              marginBottom: "6px"
            }}
          >
            Robustness analysis not performed
          </strong>

          Upload an image and click
          <strong style={{ marginLeft: "4px" }}>
            Run Robustness Test
          </strong>

        </div>

      )}


      {/* LOADING */}

      {loading && (

        <div
          style={{
            padding: "45px",
            textAlign: "center",
            background: "#f8fafc",
            borderRadius: "16px"
          }}
        >

          <div
            style={{
              fontSize: "30px",
              marginBottom: "12px"
            }}
          >
            ⟳
          </div>

          <strong>
            Running robustness tests...
          </strong>

          <p
            style={{
              color: "#64748b",
              fontSize: "13px"
            }}
          >
            DeepGuard is analyzing the original,
            compressed, resized, cropped and noisy
            versions of the image.
          </p>

        </div>

      )}


      {/* ERROR */}

      {error && (

        <div
          style={{
            padding: "18px",
            borderRadius: "12px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b"
          }}
        >

          <strong>
            Robustness Test Failed
          </strong>

          <p
            style={{
              marginBottom: 0
            }}
          >
            {error}
          </p>

        </div>

      )}


      {/* RESULTS */}

      {data && tests.length > 0 && (

        <div>


          {/* STABILITY SUMMARY */}

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "220px 1fr",
              gap: "20px",
              marginBottom: "25px"
            }}
          >


            {/* SCORE */}

            <div
              style={{
                padding: "25px",
                borderRadius: "18px",
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                textAlign: "center"
              }}
            >

              <div
                style={{
                  fontSize: "11px",
                  letterSpacing: "1.5px",
                  fontWeight: "800",
                  color: "#64748b",
                  marginBottom: "10px"
                }}
              >
                STABILITY SCORE
              </div>


              <div
                style={{
                  fontSize: "45px",
                  fontWeight: "900",
                  color: getStabilityColor()
                }}
              >
                {stability}%
              </div>


              <div
                style={{
                  fontSize: "13px",
                  fontWeight: "700",
                  color: getStabilityColor()
                }}
              >
                {getStabilityLabel()}
              </div>

            </div>


            {/* EXPLANATION */}

            <div
              style={{
                padding: "25px",
                borderRadius: "18px",
                background:
                  "linear-gradient(135deg,#eff6ff,#f5f3ff)",
                border:
                  "1px solid #dbeafe"
              }}
            >

              <h3
                style={{
                  margin: "0 0 10px",
                  fontSize: "17px",
                  color: "#172033"
                }}
              >
                Robustness Interpretation
              </h3>


              <p
                style={{
                  margin: 0,
                  color: "#475569",
                  fontSize: "14px",
                  lineHeight: "1.7"
                }}
              >

                The stability score represents how often
                the model produced the same prediction
                across the tested image transformations.

                {" "}

                A higher score indicates that the detection
                remained more consistent when the image
                was modified.

              </p>

            </div>

          </div>


          {/* TEST TABLE */}

          <div
            style={{
              border:
                "1px solid #e2e8f0",
              borderRadius: "17px",
              overflow: "hidden"
            }}
          >

            <div
              style={{
                padding: "18px 20px",
                background: "#f8fafc",
                borderBottom:
                  "1px solid #e2e8f0",
                fontWeight: "700",
                color: "#172033"
              }}
            >
              Transformation Results
            </div>


            {tests.map(
              (test, index) => {

                const isOriginal =
                  index === 0;

                const sameAsOriginal =
                  index === 0 ||
                  test.prediction ===
                    tests[0].prediction;


                return (

                  <div
                    key={test.name}
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "1.7fr 1fr 1fr 1fr",
                      alignItems: "center",
                      padding: "17px 20px",
                      borderBottom:
                        index === tests.length - 1
                          ? "none"
                          : "1px solid #eef2f7",
                      background:
                        index % 2 === 0
                          ? "#ffffff"
                          : "#fbfcfe"
                    }}
                  >


                    {/* TRANSFORMATION */}

                    <div>

                      <div
                        style={{
                          fontWeight: "700",
                          fontSize: "14px",
                          color: "#334155"
                        }}
                      >
                        {test.name}
                      </div>

                      {isOriginal && (

                        <span
                          style={{
                            display: "inline-block",
                            marginTop: "5px",
                            padding: "3px 7px",
                            borderRadius: "5px",
                            background: "#dbeafe",
                            color: "#1d4ed8",
                            fontSize: "10px",
                            fontWeight: "700"
                          }}
                        >
                          BASELINE
                        </span>

                      )}

                    </div>


                    {/* PREDICTION */}

                    <div
                      style={{
                        fontWeight: "800",
                        color:
                          test.prediction === "REAL"
                            ? "#15803d"
                            : "#dc2626"
                      }}
                    >
                      {test.prediction}
                    </div>


                    {/* CONFIDENCE */}

                    <div
                      style={{
                        color: "#475569",
                        fontSize: "14px"
                      }}
                    >
                      {test.confidence}%
                    </div>


                    {/* CONSISTENCY */}

                    <div>

                      <span
                        style={{
                          display: "inline-block",
                          padding: "6px 10px",
                          borderRadius: "20px",
                          fontSize: "11px",
                          fontWeight: "700",
                          background:
                            sameAsOriginal
                              ? "#dcfce7"
                              : "#fee2e2",
                          color:
                            sameAsOriginal
                              ? "#15803d"
                              : "#b91c1c"
                        }}
                      >
                        {sameAsOriginal
                          ? "Consistent"
                          : "Changed"}
                      </span>

                    </div>

                  </div>

                );

              }
            )}

          </div>


          {/* FOOTNOTE */}

          <p
            style={{
              marginTop: "18px",
              marginBottom: 0,
              color: "#94a3b8",
              fontSize: "12px",
              lineHeight: "1.6"
            }}
          >
            Note: Robustness testing measures prediction
            consistency under the selected transformations.
            It does not by itself establish the model's
            real-world accuracy.
          </p>

        </div>

      )}

    </section>

  );
}

export default RobustnessPanel;