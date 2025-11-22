import React from "react";

export default function AnalysisResult({ data, onProceed }) {
  const painLevel = parseInt(data?.answers?.pain_level || "0", 10);
  const symptoms = (data?.answers?.symptoms || "").toLowerCase();

  const hasContraindication =
    symptoms.includes("rash") || symptoms.includes("swelling");
  const hasWarning = painLevel > 6 || symptoms.includes("dizzy");

  return (
    <div className="card">
      <h2 className="card-title">Analysis results</h2>

      <div className="progress-card">
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: "75%" }} />
        </div>
        <p className="progress-text">
          Your treatment is approximately<span> 75% complete</span>. Adherence
          looks good based on your answers.
        </p>
      </div>

      {hasContraindication && (
        <div className="alert alert-danger">
          <div className="alert-dot" />
          <div>
            <h3>Potential contraindication detected</h3>
            <p>
              Your symptoms may suggest an allergic reaction or interaction.
              Please contact a healthcare provider as soon as possible or seek
              urgent care if symptoms worsen.
            </p>
          </div>
        </div>
      )}

      {!hasContraindication && hasWarning && (
        <div className="alert alert-warning">
          <div className="alert-dot" />
          <div>
            <h3>Unusual symptoms detected</h3>
            <p>
              Your pain level and reported symptoms are slightly outside the
              expected range. A follow-up check with your pharmacist or doctor
              is recommended.
            </p>
          </div>
        </div>
      )}

      {!hasContraindication && !hasWarning && (
        <div className="alert alert-success">
          <div className="alert-dot" />
          <div>
            <h3>On track</h3>
            <p>
              Nothing in your responses suggests urgent concerns. You’re
              progressing as expected, but we’ll still notify your pharmacist
              about this check-in.
            </p>
          </div>
        </div>
      )}

      <div className="summary-grid">
        <div className="summary-item">
          <span className="summary-label">Reported pain</span>
          <span className="summary-value">
            {painLevel ? `${painLevel}/10` : "Not reported"}
          </span>
        </div>
        <div className="summary-item">
          <span className="summary-label">New symptoms</span>
          <span className="summary-value">
            {data?.answers?.symptoms?.trim()
              ? data.answers.symptoms
              : "None recorded"}
          </span>
        </div>
      </div>

      <button onClick={onProceed} className="btn-primary full-width">
        Proceed to notification
      </button>
    </div>
  );
}
