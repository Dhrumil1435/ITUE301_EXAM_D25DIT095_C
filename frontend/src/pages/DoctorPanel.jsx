import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { DOCTOR_PANEL_DEMO_QUEUE } from '../data/mockData';

export default function DoctorPanel() {
  const { user, token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((data) => {
        const list = Array.isArray(data) ? data : data.doctors || [];
        if (active) setDoctors(list);
      })
      .catch(() => {
        // Keep panel usable even if doctors list fails
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleAvailability = async (doctor) => {
    setStatusMessage('');
    try {
      const data = await apiRequest(`/doctors/${doctor._id}`, {
        method: 'PATCH',
        token,
        body: { isAvailable: !doctor.isAvailable },
      });
      const updated = data.doctor || { ...doctor, isAvailable: !doctor.isAvailable };
      setDoctors((prev) => prev.map((d) => (d._id === doctor._id ? updated : d)));
      setStatusMessage(
        `${updated.name} is now ${updated.isAvailable ? 'Available' : 'Unavailable'} (cache invalidated).`
      );
    } catch (err) {
      setStatusMessage(err.message || 'Unable to update doctor availability.');
    }
  };

  return (
    <section className="page">
      <div className="doctor-hero-banner">
        <div className="doctor-hero-copy">
          <span className="hero-eyebrow hero-eyebrow-light">Lazy-Loaded Clinical Workspace</span>
          <h1>Doctor Panel</h1>
          <p>
            Welcome, <strong>{user?.name || 'Doctor'}</strong>. Manage daily OPD availability and
            track patient consultation stages.
          </p>
        </div>
        <img
          src="/images/doctors-team.svg"
          alt="MediSlot multi-speciality medical consultants"
          className="doctor-banner-img"
        />
      </div>

      {statusMessage && (
        <div className="alert alert-success" role="status">
          {statusMessage}
        </div>
      )}

      <div className="doctor-panel-grid">
        <div className="card">
          <div className="card-header">
            <h2>Doctor Availability Controls</h2>
            <p className="muted">
              Toggling availability updates MongoDB and invalidates the <code>doctors:all</code>{' '}
              cache.
            </p>
          </div>

          {loading ? (
            <div className="loading-box">Loading clinic roster…</div>
          ) : (
            <div className="roster-list">
              {doctors.map((doc) => (
                <div key={doc._id} className="roster-item">
                  <div>
                    <strong>{doc.name}</strong>
                    <span className="muted">
                      {doc.specialization} · ₹{doc.consultationFee}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${doc.isAvailable ? 'btn-outline' : 'btn-primary'}`}
                    onClick={() => handleToggleAvailability(doc)}
                  >
                    {doc.isAvailable ? 'Set Unavailable' : 'Set Available'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Consultation Status Updates</h2>
            <p className="muted">
              Forward-only workflow: <code>booked → checked-in → in-consultation → completed</code>.
            </p>
          </div>

          <div className="queue-preview-list">
            {DOCTOR_PANEL_DEMO_QUEUE.map((item) => (
              <div key={item.appointmentNo} className="queue-preview-item">
                <div>
                  <span className="appointment-no">{item.appointmentNo}</span>
                  <strong>{item.patientName}</strong>
                  <span className="muted">{item.complaint}</span>
                </div>
                <div className="queue-preview-meta">
                  <span className="slot-chip">{item.timeSlot}</span>
                  <span className="role-tag">{item.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
