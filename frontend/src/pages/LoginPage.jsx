import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, user, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            phone: phone.trim(),
          },
        });
        setSuccessMsg('Account created! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
        return;
      }

      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: {
          email: email.trim().toLowerCase(),
          password,
        },
      });

      const loggedInUser = data.user || {
        id: data.id,
        email: email.trim().toLowerCase(),
        role: data.role,
      };
      login(loggedInUser, data.token);
      const nextRole = loggedInUser.role || data.role;
      navigate(nextRole === 'doctor' ? '/doctor' : '/book');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page page-narrow">
      <div className="card">
        <div className="card-header">
          <h1>{mode === 'login' ? 'MediSlot Clinic Login' : 'Patient Registration'}</h1>
          <p className="muted">
            {mode === 'login'
              ? 'Sign in to book appointments, track your visits, or manage consultations.'
              : 'Create a MediSlot patient account to start booking clinic visits.'}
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
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccessMsg('');
                }}
              >
                Register Patient
              </button>
            </div>

            <form onSubmit={handleSubmit} className="form-stack">
              {error && <div className="alert alert-error">{error}</div>}
              {successMsg && <div className="alert alert-success">{successMsg}</div>}

              {mode === 'register' && (
                <>
                  <div className="form-field">
                    <label htmlFor="register-name">Full Name</label>
                    <input
                      id="register-name"
                      type="text"
                      placeholder="Aarav Shah"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="register-phone">Phone (10 digits)</label>
                    <input
                      id="register-phone"
                      type="tel"
                      pattern="[0-9]{10}"
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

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

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading
                  ? mode === 'login'
                    ? 'Signing in…'
                    : 'Creating account…'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Patient Account'}
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
