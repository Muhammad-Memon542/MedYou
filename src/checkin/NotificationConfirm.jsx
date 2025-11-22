import React, { useEffect, useState } from "react";

export default function NotificationConfirm({ onBookAppointment }) {
  const [status, setStatus] = useState("sending"); // 'sending' | 'sent'

  useEffect(() => {
    const t = setTimeout(() => setStatus("sent"), 2000);
    return () => clearTimeout(t);
  }, []);

  if (status === "sending") {
    return (
      <div className="card card-center">
        <div className="spinner animate-spin" />
        <h2 className="card-title">Sending assessment…</h2>
        <p className="card-subtitle">
          Securely transmitting your answers to your linked pharmacy.
        </p>
      </div>
    );
  }

  return (
    <div className="card card-center animate-fade-in">
      <div className="status-badge status-badge-success">Submitted</div>
      <h2 className="card-title">Assessment submitted</h2>
      <p className="card-subtitle wide">
        Your pharmacist has been notified of your latest check-in and will
        review your symptoms and progress shortly.
      </p>

      <div className="next-steps">
        <h3>Next steps</h3>
        <ul>
          <li>We’ll attach this assessment to your prescription profile.</li>
          <li>
            Your pharmacist can reach out if they see anything that needs a
            change in therapy.
          </li>
          <li>
            You can also book a follow-up conversation right now through MedYou.
          </li>
        </ul>
      </div>

      <button onClick={onBookAppointment} className="btn-primary full-width">
        Book follow-up appointment
      </button>
    </div>
  );
}
