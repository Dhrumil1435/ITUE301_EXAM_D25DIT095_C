import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('patient');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    const demoUser = {
      id: 'demo-user-1',
      name: email.split('@')[0] || 'MediSlot User',
      email: email.trim().toLowerCase(),
      role: selectedRole,
    };

    login(demoUser, 'demo-jwt-token');
    navigate(selectedRole === 'doctor' ? '/doctor' : '/book');
  };

  const handleQuickDemoLogin = (demoRole) => {
    const demoUser =
      demoRole === 'doctor'
        ? { id: 'demo-doc-1', name: 'Dr. Aarav Mehta', email: 'doctor@medislot.in', role: 'doctor' }
        : { id: 'demo-pat-1', name: 'Dhrumil Patient', email: 'patient@medislot.in', role: 'patient' };

    login(demoUser, `demo-${demoRole}-token`);
    navigate(demoRole === 'doctor' ? '/doctor' : '/book');
  };

  return (
    <section className="page page-narrow">
      <div className="card">
        <div className="card-header">
          <h1>MediSlot Clinic Login</h1>
          <p className="muted">
            Sign in to book appointments, track your visits, or manage consultations.
          </p>
        </div>

        {token ? (
          <div className="info-banner">
            <p>
              Signed in as <strong>{user?.name || user?.email}</strong> (<code>{role}</code>).
            </p>
            <div className="button-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/book')}
              >
                Book Appointment
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate('/my-appointments')}
              >
                My Appointments
              </button>
              {role === 'doctor' && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => navigate('/doctor')}
                >
                  Doctor Panel
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="form-stack">
              {error && <div className="alert alert-error">{error}</div>}

              <div className="form-field">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="patient@medislot.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="login-role">Preview Role (Task 1)</label>
                <select
                  id="login-role"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary btn-block">
                Sign In
              </button>
            </form>

            <div className="demo-divider">
              <span>Quick Demo Access (Task 1)</span>
            </div>

            <div className="button-row">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => handleQuickDemoLogin('patient')}
              >
                Continue as Patient
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => handleQuickDemoLogin('doctor')}
              >
                Continue as Doctor
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
