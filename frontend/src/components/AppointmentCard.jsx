import { getDoctorProfile } from '../data/mockData';

const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#93c5fd',
    accent: '#2563eb',
  },
  'checked-in': {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    borderColor: '#5eead4',
    accent: '#0d9488',
  },
  'in-consultation': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fdba74',
    accent: '#ea580c',
  },
  completed: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#86efac',
    accent: '#16a34a',
  },
  cancelled: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderColor: '#cbd5e1',
    accent: '#94a3b8',
  },
};

function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '';

  if (typeof dateInput === 'string') {
    const isoMatch = dateInput.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }
  }

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateInput);
  }

  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const statusTheme = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;
  const pillStyle = {
    backgroundColor: statusTheme.backgroundColor,
    color: statusTheme.color,
    borderColor: statusTheme.borderColor,
  };
  const formattedDate = formatDateDDMMYYYY(date);
  const isVideo = visitType === 'video';
  const canCancel = status === 'booked';
  const profile = getDoctorProfile(doctorName);

  return (
    <article
      className="appointment-card"
      style={{ borderTop: `4px solid ${statusTheme.accent}` }}
    >
      <div className="appointment-card-header">
        <div className="appointment-doctor-row">
          <div
            className="doc-avatar-sm"
            style={{ backgroundColor: profile.accent }}
            aria-hidden="true"
          >
            {profile.initials}
          </div>
          <div>
            <span className="appointment-no">{appointmentNo}</span>
            <h3 className="appointment-doctor">{doctorName}</h3>
            <span className="appointment-qual">{profile.qualification}</span>
          </div>
        </div>
        <div className="appointment-badges">
          {isVideo && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={pillStyle}>
            {status}
          </span>
        </div>
      </div>

      <dl className="appointment-meta">
        <div>
          <dt>Date</dt>
          <dd>{formattedDate}</dd>
        </div>
        <div>
          <dt>Time Slot</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div>
          <dt>Visit Type</dt>
          <dd>{visitType}</dd>
        </div>
        <div>
          <dt>Fee</dt>
          <dd className="fee-cell">₹{fee}</dd>
        </div>
      </dl>

      {canCancel && (
        <div className="appointment-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel && onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
