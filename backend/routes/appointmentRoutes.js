const express = require('express');
const mongoose = require('mongoose');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const { appointments, doctors } = require('../data/store');

const router = express.Router();

const STATUS_TRANSITIONS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function generateAppointmentNo() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
}

// POST /api/v1/appointments — Patient only
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  (req, res) => {
    const { doctorId, date, timeSlot, visitType } = req.validatedAppointment;

    const doctor = doctors.find((d) => d._id === doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor does not exist or is currently unavailable.',
      });
    }

    const clash = appointments.find(
      (apt) =>
        apt.doctorId === doctorId &&
        apt.date.getTime() === date.getTime() &&
        apt.timeSlot === timeSlot &&
        apt.status !== 'cancelled'
    );

    if (clash) {
      return res.status(409).json({
        success: false,
        message: 'This doctor and time slot is already booked.',
      });
    }

    const fee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const newAppointment = {
      _id: new mongoose.Types.ObjectId().toString(),
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId: doctor._id,
      date,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
      createdAt: new Date(),
    };

    appointments.push(newAppointment);

    return res.status(201).json({
      success: true,
      appointment: {
        ...newAppointment,
        doctorId: {
          _id: doctor._id,
          name: doctor.name,
          specialization: doctor.specialization,
        },
      },
    });
  }
);

// GET /api/v1/appointments/my — Patient only
router.get('/my', authGuard, authorize('patient'), (req, res) => {
  const myAppointments = appointments
    .filter((apt) => apt.patientId === req.user.id)
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .map((apt) => {
      const doctor = doctors.find((d) => d._id === apt.doctorId);
      return {
        ...apt,
        doctorId: doctor
          ? { _id: doctor._id, name: doctor.name, specialization: doctor.specialization }
          : apt.doctorId,
      };
    });

  return res.status(200).json({
    success: true,
    appointments: myAppointments,
  });
});

// PATCH /api/v1/appointments/:id/cancel — Owner only
router.patch('/:id/cancel', authGuard, (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID.',
    });
  }

  const appointment = appointments.find((apt) => apt._id === id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  if (appointment.patientId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: you can only cancel your own appointments.',
    });
  }

  if (appointment.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: 'Only appointments with status "booked" can be cancelled.',
    });
  }

  appointment.status = 'cancelled';
  const doctor = doctors.find((d) => d._id === appointment.doctorId);

  return res.status(200).json({
    success: true,
    appointment: {
      ...appointment,
      doctorId: doctor
        ? { _id: doctor._id, name: doctor.name, specialization: doctor.specialization }
        : appointment.doctorId,
    },
  });
});

// PATCH /api/v1/appointments/:id/status — Doctor only
router.patch('/:id/status', authGuard, authorize('doctor'), (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID.',
    });
  }

  const appointment = appointments.find((apt) => apt._id === id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  const expectedNext = STATUS_TRANSITIONS[appointment.status];
  if (!expectedNext) {
    return res.status(400).json({
      success: false,
      message: `Cannot advance status from "${appointment.status}".`,
    });
  }

  const requestedStatus = req.body?.status;
  if (requestedStatus && requestedStatus !== expectedNext) {
    return res.status(400).json({
      success: false,
      message: `Invalid status transition. Next allowed status is "${expectedNext}".`,
    });
  }

  appointment.status = expectedNext;

  return res.status(200).json({
    success: true,
    appointment,
  });
});

module.exports = router;
