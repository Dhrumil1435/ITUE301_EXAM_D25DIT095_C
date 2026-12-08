const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

const users = [];

// Seed a default doctor login account for Task 3 API testing (Task 4 moves this to MongoDB)
const seededDoctorUserId = new mongoose.Types.ObjectId().toString();
users.push({
  _id: seededDoctorUserId,
  name: 'Dr. Aarav Mehta',
  email: 'doctor@medislot.in',
  password: bcrypt.hashSync('Doctor@123', 10),
  phone: '9876543210',
  role: 'doctor',
});

const doctors = [
  {
    _id: new mongoose.Types.ObjectId().toString(),
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    _id: new mongoose.Types.ObjectId().toString(),
    name: 'Dr. Priya Sharma',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    _id: new mongoose.Types.ObjectId().toString(),
    name: 'Dr. Rohan Patel',
    specialization: 'Pediatrics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    _id: new mongoose.Types.ObjectId().toString(),
    name: 'Dr. Neha Desai',
    specialization: 'Orthopedics',
    consultationFee: 900,
    isAvailable: false,
  },
];

const appointments = [];

module.exports = {
  users,
  doctors,
  appointments,
};
