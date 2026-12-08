import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';
import { SAMPLE_APPOINTMENTS } from '../data/mockData';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(SAMPLE_APPOINTMENTS);

  const handleCancel = (appointmentNo) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.appointmentNo === appointmentNo ? { ...apt, status: 'cancelled' } : apt
      )
    );
  };

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p className="muted">View your upcoming and past MediSlot consultations.</p>
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="card empty-state">
          <p>You have no appointments yet.</p>
        </div>
      ) : (
        <div className="appointments-grid">
          {appointments.map((apt) => (
            <AppointmentCard
              key={apt.appointmentNo}
              appointmentNo={apt.appointmentNo}
              doctorName={apt.doctorName}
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
