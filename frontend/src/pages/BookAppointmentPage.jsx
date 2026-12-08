import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  ALLOWED_TIME_SLOTS,
  calculatePayableFee,
  getDoctorProfile,
} from '../data/mockData';

function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayISO);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorsError('');
      try {
        const data = await apiRequest('/doctors');
        const list = Array.isArray(data) ? data : data.doctors || data.data || [];
        if (isMounted) {
          setDoctors(list);
          if (list.length > 0) {
            const firstAvailable = list.find((d) => d.isAvailable) || list[0];
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (isMounted) {
          setDoctorsError(err.message || 'Unable to load doctors list.');
        }
      } finally {
        if (isMounted) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      isMounted = false;
    };
  }, []);

  // Payable fee is derived during render from the selected doctor and visitType (not stored in state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId) || null;
  const payableFee = selectedDoctor
    ? calculatePayableFee(selectedDoctor.consultationFee, visitType)
    : null;
  const selectedProfile = selectedDoctor
    ? getDoctorProfile(selectedDoctor.name, selectedDoctor.specialization)
    : null;
  const discountAmount =
    selectedDoctor && visitType === 'video'
      ? selectedDoctor.consultationFee - payableFee
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setConfirmation(null);

    if (!doctorId) {
      setError('Please select a doctor.');
      return;
    }

    if (!date) {
      setError('Please select an appointment date.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: {
          doctorId,
          date,
          timeSlot,
          visitType,
        },
      });

      const created = data.appointment || data;
      setConfirmation({
        appointmentNo: created.appointmentNo,
        doctorName: selectedDoctor?.name || created.doctorId?.name || 'Doctor',
        date: created.date || date,
        timeSlot: created.timeSlot || timeSlot,
        visitType: created.visitType || visitType,
        fee: created.fee ?? payableFee,
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Could not book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">Appointment Studio</span>
          <h1>Book an Appointment</h1>
          <p className="muted">
            Choose your specialist, select an available morning slot, and get 20% off on video visits.
          </p>
        </div>
      </div>

      <div className="booking-layout">
        <div className="card">
          {loadingDoctors ? (
            <div className="loading-box" role="status">
              Loading doctors…
            </div>
          ) : doctorsError ? (
            <div className="alert alert-error">{doctorsError}</div>
          ) : (
            <form onSubmit={handleSubmit} className="form-stack">
              {error && <div className="alert alert-error">{error}</div>}

              <div className="form-field">
                <label htmlFor="doctor-select">Select Specialist</label>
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
                  <label htmlFor="appointment-date">Preferred Date</label>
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

              <div className="slot-pills" aria-label="Quick time slot selector">
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-pill ${timeSlot === slot ? 'active' : ''}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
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

              <div className="visit-mode-cards">
                <button
                  type="button"
                  className={`visit-mode-card ${visitType === 'in-person' ? 'selected' : ''}`}
                  onClick={() => setVisitType('in-person')}
                >
                  <strong>In-Person Clinic Visit</strong>
                  <span>OPD consultation at MediSlot Wing</span>
                </button>
                <button
                  type="button"
                  className={`visit-mode-card ${visitType === 'video' ? 'selected' : ''}`}
                  onClick={() => setVisitType('video')}
                >
                  <strong>Video Consultation · 20% Off</strong>
                  <span>HD remote consultation with doctor</span>
                </button>
              </div>

              <div className="fee-summary" aria-live="polite">
                <div>
                  <span className="fee-label">Payable fee:</span>
                  <span className="fee-note">
                    {visitType === 'video' ? '20% video discount applied' : 'Standard OPD fee'}
                  </span>
                </div>
                <strong>₹{payableFee !== null ? payableFee : '___'}</strong>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? 'Booking appointment…' : 'Confirm Booking'}
              </button>
            </form>
          )}

          {confirmation && (
            <div className="alert alert-success" role="status">
              <strong>Appointment Confirmed!</strong> Booking No:{' '}
              <code>{confirmation.appointmentNo}</code> with {confirmation.doctorName} at{' '}
              {confirmation.timeSlot} ({confirmation.visitType}) — ₹{confirmation.fee}
            </div>
          )}
        </div>

        <aside className="booking-sidebar">
          {selectedDoctor && selectedProfile && (
            <div className="card sidebar-card">
              <div className="doctor-showcase-top">
                <div
                  className="doc-avatar-lg"
                  style={{ backgroundColor: selectedProfile.accent }}
                  aria-hidden="true"
                >
                  {selectedProfile.initials}
                </div>
                <span
                  className={`availability-badge ${
                    selectedDoctor.isAvailable ? 'available' : 'unavailable'
                  }`}
                >
                  {selectedDoctor.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <h3>{selectedDoctor.name}</h3>
              <p className="doc-specialty">
                {selectedDoctor.specialization} · {selectedProfile.qualification}
              </p>
              <p className="doc-bio">{selectedProfile.bio}</p>

              <div className="sidebar-meta-list">
                <div>
                  <span>Clinic Room</span>
                  <strong>{selectedProfile.room}</strong>
                </div>
                <div>
                  <span>Patient Rating</span>
                  <strong>
                    ★ {selectedProfile.rating} ({selectedProfile.reviews} reviews)
                  </strong>
                </div>
              </div>

              <div className="fee-breakdown">
                <div>
                  <span>Base Consultation Fee</span>
                  <span>₹{selectedDoctor.consultationFee}</span>
                </div>
                <div>
                  <span>Video Discount (20%)</span>
                  <span className="discount-text">-₹{discountAmount}</span>
                </div>
                <div className="fee-breakdown-total">
                  <span>Total Payable</span>
                  <strong>₹{payableFee}</strong>
                </div>
              </div>
            </div>
          )}

          <div className="card sidebar-card telehealth-card">
            <img
              src="/images/telehealth.svg"
              alt="MediSlot encrypted HD video consultation"
              className="telehealth-img"
            />
            <h3>Video Consultations Save 20%</h3>
            <p className="muted">
              Connect securely from home with instant SMS booking reminders and full visit status
              tracking.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
