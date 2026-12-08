import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ALLOWED_TIME_SLOTS, calculatePayableFee } from '../data/mockData';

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
    <section className="page page-narrow">
      <div className="card">
        <div className="card-header">
          <h1>Book an Appointment</h1>
          <p className="muted">
            Select a doctor, preferred slot, and visit mode. Video consultations receive a 20% discount.
          </p>
        </div>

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
    </section>
  );
}
