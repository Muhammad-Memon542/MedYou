import React, { useState } from "react";

const QUESTIONS = [
  {
    id: "adherence",
    text: "Have you been taking your medication regularly as prescribed?",
    type: "select",
    options: ["Yes, always", "Mostly", "Sometimes", "No, rarely"],
  },
  {
    id: "symptoms",
    text: "Have you experienced any new symptoms since starting this medication?",
    type: "textarea",
  },
  {
    id: "pain_level",
    text: "On a scale of 1–10, how would you rate your current pain level?",
    type: "select",
    options: ["1","2","3","4","5","6","7","8","9","10"],
  },
];

export default function AssessmentSurvey({ onComplete }) {
  const [answers, setAnswers] = useState({});
  const [photo, setPhoto] = useState(null);

  const handleInputChange = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setPhoto(e.target.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete({ answers, photo });
  };

  return (
    <div className="card">
      <h2 className="card-title">Treatment assessment</h2>
      <p className="card-subtitle">
        Help us understand how you’re doing on{" "}
        <span className="highlight-pill">Amoxicillin 500 mg</span>.
      </p>

      <form onSubmit={handleSubmit} className="checkin-form">
        {QUESTIONS.map((q) => (
          <div key={q.id} className="form-group">
            <label className="form-label">{q.text}</label>

            {q.type === "select" ? (
              <select
                className="input-field"
                required
                onChange={(e) => handleInputChange(q.id, e.target.value)}
              >
                <option value="">Select an option</option>
                {q.options?.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : q.type === "textarea" ? (
              <textarea
                className="input-field input-textarea"
                required
                onChange={(e) => handleInputChange(q.id, e.target.value)}
              />
            ) : (
              <input
                className="input-field"
                required
                onChange={(e) => handleInputChange(q.id, e.target.value)}
              />
            )}
          </div>
        ))}

        <div className="form-group form-group-border">
          <label className="form-label">
            Upload a photo of your condition (optional)
          </label>

          <label className="upload-box">
            <div className="upload-inner">
              <div className="upload-icon" />
              <p className="upload-text">
                <span>Click to upload</span> or drag & drop
              </p>
            </div>
            <input
              type="file"
              accept="image/*"
              className="upload-input"
              onChange={handlePhotoChange}
            />
          </label>

          {photo && (
            <p className="upload-selected">Selected: {photo.name}</p>
          )}
        </div>

        <button type="submit" className="btn-primary full-width">
          Submit assessment
        </button>
      </form>
    </div>
  );
}
