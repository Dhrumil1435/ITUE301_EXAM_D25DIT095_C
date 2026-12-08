import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/appointments/my', { token });
        const list = Array.isArray(data) ? data : data.appointments || data.data || [];
        if (isMounted) {
          setAppointments(list);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (isMounted) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionError('');
    const target = appointments.find((apt) => apt.appointmentNo === appointmentNo);
    if (!target?._id) return;

    try {
      const data = await apiRequest(`/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });
      const updated = data.appointment || data;
      setAppointments((prev) =>
        prev.map((apt) =>
          apt._id === target._id
            ? { ...apt, ...updated, doctorId: updated.doctorId || apt.doctorId }
            : apt
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setActionError(err.message || 'Unable to cancel appointment. Please try again.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">Patient Dashboard</span>
          <h1>My Appointments</h1>
          <p className="muted">View, filter, and manage your MediSlot consultations.</p>
        </div>

        <div className="filters-bar">
          <div className="filter-field">
            <label htmlFor="status-filter">Status</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="visit-type-filter">Visit Type</label>
            <select
              id="visit-type-filter"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!loading && !error && (
        <div className="kpi-strip">
          <div className="kpi-card">
            <span>Total Bookings</span>
            <strong>{appointments.length}</strong>
          </div>
          <div className="kpi-card">
            <span>Upcoming Booked</span>
            <strong>{bookedCount}</strong>
          </div>
          <div className="kpi-card">
            <span>Video Consults</span>
            <strong>{videoCount}</strong>
          </div>
          <div className="kpi-card">
            <span>Completed Visits</span>
            <strong>{completedCount}</strong>
          </div>
        </div>
      )}

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading ? (
        <div className="card loading-box" role="status">
          Loading your appointments…
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="card empty-state">
          <p>No appointments match the selected filters.</p>
          <Link to="/book" className="btn btn-primary btn-sm">
            Book a New Appointment
          </Link>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((apt) => (
            <AppointmentCard
              key={apt._id || apt.appointmentNo}
              appointmentNo={apt.appointmentNo}
              doctorName={apt.doctorName || apt.doctorId?.name || 'Doctor'}
              date={apt.date}
              timeSlot={apt.timeSlot}
              visitType={apt.visitType}
              status={apt.status}
              fee={apt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
