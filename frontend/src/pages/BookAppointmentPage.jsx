import { useState } from 'react';
import {
  ALLOWED_TIME_SLOTS,
  SAMPLE_DOCTORS,
  calculatePayableFee,
} from '../data/mockData';

function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export default function BookAppointmentPage() {
  const doctors = SAMPLE_DOCTORS;

  const [doctorId, setDoctorId] = useState(doctors[0]?._id || '');
  const [date, setDate] = useState(getTodayISO);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');

  // Payable fee is derived during render from the selected doctor and visitType (not stored in state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId) || null;
  const payableFee = selectedDoctor
    ? calculatePayableFee(selectedDoctor.consultationFee, visitType)
    : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setConfirmation(null);

    if (!selectedDoctor) {
      setError('Please select a doctor.');
      return;
    }

    if (!selectedDoctor.isAvailable) {
      setError(`${selectedDoctor.name} is currently unavailable. Please choose another doctor.`);
      return;
    }

    if (!date) {
      setError('Please select an appointment date.');
      return;
    }

    const generatedNo = `MS${Date.now().toString().slice(-8)}`;
    setConfirmation({
      appointmentNo: generatedNo,
      doctorName: selectedDoctor.name,
      date,
      timeSlot,
      visitType,
      fee: payableFee,
    });
  };

  return (
    <section className="page page-narrow">
      <div className="card">
        <div className="card-header">
          <h1>Book an Appointment</h1>
          <p className="muted">
            Select a doctor, preferred slot, and visit mode. Video consultations receive a 20% discount.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-field">
            <label htmlFor="doctor-select">Doctor</label>
            <select
              id="doctor-select"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              <option value="">-- Select Doctor --</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="appointment-date">Date</label>
              <input
                id="appointment-date"
                type="date"
                min={getTodayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="time-slot">Time Slot</label>
              <select
                id="time-slot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="visit-type">Visit Type</label>
            <select
              id="visit-type"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
              required
            >
              <option value="in-person">In-Person (Full Fee)</option>
              <option value="video">Video Consultation (80% Fee)</option>
            </select>
          </div>

          <div className="fee-summary" aria-live="polite">
            <span>Payable fee:</span>
            <strong>₹{payableFee !== null ? payableFee : '___'}</strong>
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Confirm Booking
          </button>
        </form>

        {confirmation && (
          <div className="alert alert-success" role="status">
            <strong>Appointment Preview Created:</strong> {confirmation.appointmentNo} with{' '}
            {confirmation.doctorName} on {confirmation.date} at {confirmation.timeSlot} (
            {confirmation.visitType}) — ₹{confirmation.fee}
          </div>
        )}
      </div>
    </section>
  );
}
