export const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export const DOCTOR_PROFILES = {
  'Dr. Aarav Mehta': {
    initials: 'AM',
    qualification: 'MD, DM (Cardiology)',
    experience: '14 yrs exp',
    rating: '4.9',
    reviews: 218,
    room: 'Suite 204 · Wing A',
    accent: '#0f4c81',
    bio: 'Preventive cardiology, ECG diagnostics, and hypertension care.',
  },
  'Dr. Priya Sharma': {
    initials: 'PS',
    qualification: 'MBBS, MD (Dermatology)',
    experience: '10 yrs exp',
    rating: '4.8',
    reviews: 174,
    room: 'Suite 108 · Wing B',
    accent: '#0d9488',
    bio: 'Clinical dermatology, skin allergy panels, and teledermatology.',
  },
  'Dr. Rohan Patel': {
    initials: 'RP',
    qualification: 'MBBS, MD (Pediatrics)',
    experience: '11 yrs exp',
    rating: '4.9',
    reviews: 260,
    room: 'Suite 102 · Wing A',
    accent: '#2563eb',
    bio: 'Child wellness, immunization schedules, and pediatric nutrition.',
  },
  'Dr. Neha Desai': {
    initials: 'ND',
    qualification: 'MS (Orthopedics)',
    experience: '12 yrs exp',
    rating: '4.7',
    reviews: 142,
    room: 'Suite 301 · Wing C',
    accent: '#7c3aed',
    bio: 'Sports injury recovery, joint mobility, and spine rehabilitation.',
  },
};

export const SAMPLE_DOCTORS = [
  {
    _id: 'doc-1',
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    _id: 'doc-2',
    name: 'Dr. Priya Sharma',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    _id: 'doc-3',
    name: 'Dr. Rohan Patel',
    specialization: 'Pediatrics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    _id: 'doc-4',
    name: 'Dr. Neha Desai',
    specialization: 'Orthopedics',
    consultationFee: 900,
    isAvailable: false,
  },
];

export const CLINIC_HIGHLIGHTS = [
  {
    title: 'Zero Double-Booking',
    detail: 'Real-time slot clash protection across every doctor & time window.',
  },
  {
    title: 'Instant Video Discount',
    detail: 'Automatic 20% fee savings on online video consultations.',
  },
  {
    title: 'Live Visit Tracking',
    detail: 'Follow every stage from booked to checked-in and completed.',
  },
];

export const DOCTOR_PANEL_DEMO_QUEUE = [
  {
    appointmentNo: 'MS2026120811',
    patientName: 'Ananya Verma',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'checked-in',
    complaint: 'Follow-up blood pressure review',
  },
  {
    appointmentNo: 'MS2026120812',
    patientName: 'Kabir Joshi',
    timeSlot: '10:00',
    visitType: 'in-person',
    status: 'booked',
    complaint: 'Annual cardiac wellness check',
  },
  {
    appointmentNo: 'MS2026120813',
    patientName: 'Meera Nair',
    timeSlot: '10:30',
    visitType: 'video',
    status: 'in-consultation',
    complaint: 'Medication dosage consultation',
  },
];

export function getDoctorProfile(name, specialization) {
  if (DOCTOR_PROFILES[name]) return DOCTOR_PROFILES[name];
  const initials = (name || 'DR')
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
  return {
    initials: initials || 'DR',
    qualification: `Specialist (${specialization || 'General'})`,
    experience: '8+ yrs exp',
    rating: '4.8',
    reviews: 95,
    room: 'Main OPD Wing',
    accent: '#0f4c81',
    bio: `Dedicated ${specialization || 'clinical'} specialist at MediSlot Clinic.`,
  };
}

export function calculatePayableFee(consultationFee, visitType) {
  if (!consultationFee) return 0;
  return visitType === 'video'
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}
