import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { user } = useAuth();

  return (
    <section className="page">
      <div className="card">
        <div className="card-header">
          <h1>Doctor Panel</h1>
          <p className="muted">
            Welcome, {user?.name || 'Doctor'}. Manage daily consultation queues and availability.
          </p>
        </div>

        <div className="placeholder-box">
          <h2>Consultation Status Updates</h2>
          <p className="muted">
            Status workflow tools (<code>booked → checked-in → in-consultation → completed</code>)
            and doctor availability controls will be connected here.
          </p>
        </div>
      </div>
    </section>
  );
}
