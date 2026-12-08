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

export const SAMPLE_APPOINTMENTS = [
  {
    _id: 'apt-1',
    appointmentNo: 'MS2026120801',
    doctorName: 'Dr. Priya Sharma',
    date: '2026-12-10T00:00:00.000Z',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    _id: 'apt-2',
    appointmentNo: 'MS2026120802',
    doctorName: 'Dr. Aarav Mehta',
    date: '2026-12-09T00:00:00.000Z',
    timeSlot: '10:30',
    visitType: 'in-person',
    status: 'checked-in',
    fee: 800,
  },
  {
    _id: 'apt-3',
    appointmentNo: 'MS2026120803',
    doctorName: 'Dr. Rohan Patel',
    date: '2026-12-08T00:00:00.000Z',
    timeSlot: '11:00',
    visitType: 'video',
    status: 'in-consultation',
    fee: 480,
  },
  {
    _id: 'apt-4',
    appointmentNo: 'MS2026120804',
    doctorName: 'Dr. Priya Sharma',
    date: '2026-12-05T00:00:00.000Z',
    timeSlot: '12:00',
    visitType: 'in-person',
    status: 'completed',
    fee: 500,
  },
  {
    _id: 'apt-5',
    appointmentNo: 'MS2026120805',
    doctorName: 'Dr. Aarav Mehta',
    date: '2026-12-04T00:00:00.000Z',
    timeSlot: '09:00',
    visitType: 'in-person',
    status: 'cancelled',
    fee: 800,
  },
];

export function calculatePayableFee(consultationFee, visitType) {
  if (!consultationFee) return 0;
  return visitType === 'video'
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}
