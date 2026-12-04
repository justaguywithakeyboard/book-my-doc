const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/appointments - Patient: Book an appointment
router.post('/', protect, async (req, res) => {
  try {
    const { doctorId, date, timeSlot, reason } = req.body;
    if (!doctorId || !date || !timeSlot) {
      return res.status(400).json({ message: 'Doctor, date, and time slot are required' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Prevent duplicate bookings for the same doctor, date, and time slot
    const existingBooking = await Appointment.findOne({
      doctor: doctorId,
      date,
      timeSlot,
      status: { $ne: 'Cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        message: 'This time slot is already booked for the selected doctor and date',
      });
    }

    const appointment = await Appointment.create({
      patient: req.user.id,
      doctor: doctorId,
      date,
      timeSlot,
      reason: reason || '',
      status: 'Pending',
    });

    const populated = await appointment.populate('doctor', 'name specialization consultationFee');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to book appointment', error: error.message });
  }
});

// GET /api/appointments/my - Patient: View own appointments
router.get('/my', protect, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user.id })
      .populate('doctor', 'name specialization experience consultationFee')
      .sort({ date: 1, createdAt: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch your appointments', error: error.message });
  }
});

// PATCH /api/appointments/:id/cancel - Patient: Cancel own appointment
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.patient.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this appointment' });
    }

    if (appointment.status === 'Completed') {
      return res.status(400).json({ message: 'Completed appointments cannot be cancelled' });
    }

    appointment.status = 'Cancelled';
    await appointment.save();

    const populated = await appointment.populate('doctor', 'name specialization consultationFee');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to cancel appointment', error: error.message });
  }
});

// GET /api/appointments - Admin: View all appointments
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialization consultationFee')
      .sort({ date: 1, createdAt: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
  }
});

// PATCH /api/appointments/:id/status - Admin: Update appointment status
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialization consultationFee');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
});

module.exports = router;
