const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

/**
 * GET /api/v1/doctors
 * Returns all doctors.
 */
const getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().select('-__v').lean();
    return res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/doctors/:id
 * Toggles a doctor's availability.
 */
const toggleAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid doctor ID' });
    }

    const doctor = await Doctor.findById(id).select('-__v');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    const doctorObj = doctor.toObject();
    delete doctorObj.__v;

    return res.status(200).json({ success: true, data: doctorObj });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDoctors, toggleAvailability };
