require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Sharma',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Patel',
    specialization: 'Pediatrics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Desai',
    specialization: 'Orthopedics',
    consultationFee: 900,
    isAvailable: false,
  },
];

async function seed() {
  await connectDB();

  for (const doc of SEED_DOCTORS) {
    await Doctor.findOneAndUpdate(
      { name: doc.name, specialization: doc.specialization },
      { $setOnInsert: doc },
      { upsert: true, returnDocument: 'after' }
    );
  }
  console.log(`Seeded ${SEED_DOCTORS.length} doctors (including unavailable doctor).`);

  const doctorEmail = 'doctor@medislot.in';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Aarav Mehta',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('Seeded doctor account: doctor@medislot.in / Doctor@123');
  } else {
    console.log('Doctor account already exists: doctor@medislot.in');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
