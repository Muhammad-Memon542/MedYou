import React, { useState } from "react";

export default function AppointmentBooking() {
  const [provider, setProvider] = useState("pharmacist");
  const [selectedTime, setSelectedTime] = useState(null);
  const [booked, setBooked] = useState(false);

  const TIMES = [
    "09:00 AM",
    "09:30 AM",
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "01:00 PM",
    "01:30 PM",
    "02:00 PM",
    "03:30 PM",
    "04:00 PM",
  ];

  const handleBook = () => {
    if (selectedTime) {
      setBooked(true);
    }
  };

  if (booked) {
    return (
      <div className="card card-center animate-fade-in">
        <div className="status-badge status-badge-info">
          Appointment booked
        </div>
        <h2 className="card-title">You’re all set</h2>
        <p className="card-subtitle wide">
          We’ve reserved a <strong>{provider}</strong> appointment at{" "}
          <strong>{selectedTime}</strong>. You’ll receive a confirmation from
          your pharmacy with details.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="card-title">Book a follow-up</h2>

      <div className="provider-toggle">
        <button
          type="button"
          className={
            "provider-pill" +
            (provider === "pharmacist" ? " provider-pill-active" : "")
          }
          onClick={() => setProvider("pharmacist")}
        >
          Pharmacist
        </button>
        <button
          type="button"
          className={
            "provider-pill" +
            (provider === "doctor" ? " provider-pill-active" : "")
          }
          onClick={() => setProvider("doctor")}
        >
          Family doctor
        </button>
      </div>

      <p className="card-subtitle">
        Select a time that works for you in the next few days:
      </p>

      <div className="time-grid">
        {TIMES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSelectedTime(t)}
            className={
              "time-slot" + (selectedTime === t ? " time-slot-active" : "")
            }
          >
            {t}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handleBook}
        disabled={!selectedTime}
        className="btn-primary full-width"
      >
        Confirm appointment
      </button>
    </div>
  );
}
