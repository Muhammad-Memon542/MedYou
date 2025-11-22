import React, { useState } from "react";
import AssessmentSurvey from "./AssessmentSurvey";
import AnalysisResult from "./AnalysisResult";
import NotificationConfirm from "./NotificationConfirm";
import AppointmentBooking from "./AppointmentBooking";

const STEP_META = {
  survey: { index: 1, label: "Assessment survey" },
  analysis: { index: 2, label: "Safety & progress analysis" },
  notification: { index: 3, label: "Notify pharmacy" },
  booking: { index: 4, label: "Book follow-up" },
};

export default function TreatmentFlow({ onClose }) {
  const [step, setStep] = useState("survey");
  const [surveyData, setSurveyData] = useState(null);

  const meta = STEP_META[step];

  return (
    <>
      <div className="checkin-header">
        <div>
          <p className="checkin-eyebrow">
            Step {meta.index} of 4 · {meta.label}
          </p>
          <h2 className="checkin-title">Medication check-in</h2>
          <p className="checkin-sub">
            Answer a few quick questions, let MedYou analyze your responses, and
            then notify your pharmacy and book a follow-up without leaving this
            screen.
          </p>
        </div>
        <button type="button" className="checkin-close" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="checkin-body">
        {step === "survey" && (
          <AssessmentSurvey
            onComplete={(data) => {
              setSurveyData(data);
              setStep("analysis");
            }}
          />
        )}

        {step === "analysis" && surveyData && (
          <AnalysisResult
            data={surveyData}
            onProceed={() => setStep("notification")}
          />
        )}

        {step === "notification" && (
          <NotificationConfirm
            onBookAppointment={() => setStep("booking")}
          />
        )}

        {step === "booking" && <AppointmentBooking />}
      </div>

      <div className="checkin-footer">
        <button type="button" className="checkin-secondary" onClick={onClose}>
          Close
        </button>
      </div>
    </>
  );
}
