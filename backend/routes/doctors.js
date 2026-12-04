const express = require('express');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/doctors - List all doctors or search by specialization
router.get('/', async (req, res) => {
  try {
    const { specialization } = req.query;
    const filter = {};
    if (specialization && specialization.trim()) {
      filter.specialization = { $regex: specialization.trim(), $options: 'i' };
    }
    const doctors = await Doctor.find(filter).sort({ createdAt: -1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch doctors', error: error.message });
  }
});

// GET /api/doctors/:id - Get a single doctor
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch doctor', error: error.message });
  }
});

// GET /api/doctors/:id/booked-slots?date=YYYY-MM-DD - Get already booked slots for a date
router.get('/:id/booked-slots', async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ message: 'Date query parameter is required' });
    }
    const bookings = await Appointment.find({
      doctor: req.params.id,
      date,
      status: { $ne: 'Cancelled' },
    }).select('timeSlot');

    res.json(bookings.map((b) => b.timeSlot));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch booked slots', error: error.message });
  }
});

// POST /api/doctors - Admin: Add a new doctor
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, specialization, experience, consultationFee, availableTimings } = req.body;
    if (!name || !specialization || experience === undefined || consultationFee === undefined) {
      return res.status(400).json({ message: 'All doctor fields are required' });
    }

    const timingsArray = Array.isArray(availableTimings)
      ? availableTimings
      : String(availableTimings || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

    const doctor = await Doctor.create({
      name,
      specialization,
      experience: Number(experience),
      consultationFee: Number(consultationFee),
      availableTimings: timingsArray.length > 0 ? timingsArray : undefined,
    });

    res.status(201).json(doctor);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create doctor', error: error.message });
  }
});

// PUT /api/doctors/:id - Admin: Update a doctor profile
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { name, specialization, experience, consultationFee, availableTimings } = req.body;
    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (specialization !== undefined) updateData.specialization = specialization;
    if (experience !== undefined) updateData.experience = Number(experience);
    if (consultationFee !== undefined) updateData.consultationFee = Number(consultationFee);
    if (availableTimings !== undefined) {
      updateData.availableTimings = Array.isArray(availableTimings)
        ? availableTimings
        : String(availableTimings)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
    }

    const doctor = await Doctor.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update doctor', error: error.message });
  }
});

// DELETE /api/doctors/:id - Admin: Delete a doctor profile
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete doctor', error: error.message });
  }
});

module.exports = router;
