import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  CLINIC_HIGHLIGHTS,
  SAMPLE_DOCTORS,
  getDoctorProfile,
} from '../data/mockData';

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
  const [doctors, setDoctors] = useState(SAMPLE_DOCTORS);

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((data) => {
        const list = Array.isArray(data) ? data : data.doctors || data.data || [];
        if (active && list.length > 0) {
          setDoctors(list);
        }
      })
      .catch(() => {
        // Keep sample doctors showcase if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const fillDemoCredentials = (demoEmail, demoPassword) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setSuccessMsg('');
  };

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
    <section className="page">
      <div className="hero-grid">
        <div className="hero-panel">
          <div className="hero-eyebrow">Smart Multi-Speciality Clinic Platform</div>
          <h1 className="hero-title">
            Skip the morning rush. Book verified clinic &amp; video slots in seconds.
          </h1>
          <p className="hero-subtitle">
            MediSlot replaces paper registers with real-time slot clash protection, transparent
            consultation fees, and live visit tracking from booking to completion.
          </p>

          <div className="hero-illustration-wrap">
            <img
              src="/images/clinic-hero.svg"
              alt="MediSlot specialist doctor consultation and live clinic schedule"
              className="hero-illustration"
            />
          </div>

          <div className="highlights-grid">
            {CLINIC_HIGHLIGHTS.map((item) => (
              <div key={item.title} className="highlight-card">
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-column">
          <div className="card auth-card">
            <div className="card-header">
              <h2>{mode === 'login' ? 'MediSlot Portal Sign In' : 'Patient Registration'}</h2>
              <p className="muted">
                {mode === 'login'
                  ? 'Access your appointments, book new consultations, or open doctor tools.'
                  : 'Create a MediSlot patient account to book in-person or video visits.'}
              </p>
            </div>

            {token ? (
              <div className="info-banner">
                <p>
                  Signed in as <strong>{user?.name || user?.email}</strong>{' '}
                  <span className="role-tag">{role}</span>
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
                    <label htmlFor="login-email">Email Address</label>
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
                      ? 'Sign In to MediSlot'
                      : 'Create Patient Account'}
                  </button>
                </form>

                <div className="demo-divider">
                  <span>Quick Credential Autofill</span>
                </div>

                <div className="demo-autofill-row">
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => fillDemoCredentials('dhrumil@medislot.in', 'Patient@123')}
                  >
                    Patient Demo
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => fillDemoCredentials('doctor@medislot.in', 'Doctor@123')}
                  >
                    Doctor Demo
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="clinic-stat-strip">
            <div>
              <strong>09:00–12:30</strong>
              <span>Morning OPD Slots</span>
            </div>
            <div>
              <strong>20% Off</strong>
              <span>Video Consults</span>
            </div>
            <div>
              <strong>Instant</strong>
              <span>SMS Reminders</span>
            </div>
          </div>
        </div>
      </div>

      <section className="specialists-section">
        <div className="section-heading">
          <div>
            <h2>Our Multi-Speciality Consultants</h2>
            <p className="muted">
              Verified clinic specialists with transparent in-person and video consultation fees.
            </p>
          </div>
          <span className="section-badge">{doctors.length} Specialists Listed</span>
        </div>

        <div className="doctors-showcase-grid">
          {doctors.map((doc) => {
            const profile = getDoctorProfile(doc.name, doc.specialization);
            return (
              <article key={doc._id || doc.name} className="doctor-showcase-card">
                <div className="doctor-showcase-top">
                  <div
                    className="doc-avatar-lg"
                    style={{ backgroundColor: profile.accent }}
                    aria-hidden="true"
                  >
                    {profile.initials}
                  </div>
                  <span
                    className={`availability-badge ${
                      doc.isAvailable ? 'available' : 'unavailable'
                    }`}
                  >
                    {doc.isAvailable ? 'Available Today' : 'Unavailable'}
                  </span>
                </div>

                <h3>{doc.name}</h3>
                <p className="doc-specialty">
                  {doc.specialization} · {profile.experience}
                </p>
                <p className="doc-bio">{profile.bio}</p>

                <div className="doc-card-footer">
                  <div>
                    <span className="doc-fee">₹{doc.consultationFee}</span>
                    <span className="doc-fee-sub">
                      Video: ₹{Math.round(doc.consultationFee * 0.8)}
                    </span>
                  </div>
                  <span className="doc-rating">
                    ★ {profile.rating} ({profile.reviews})
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </section>
  );
}
