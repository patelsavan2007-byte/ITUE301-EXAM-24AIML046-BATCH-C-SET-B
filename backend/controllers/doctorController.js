const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const cache = require('../cache/cacheInstance');

const CACHE_KEY = 'doctors:all';

/**
 * GET /api/v1/doctors
 * Returns all doctors, cached in-memory for 60 seconds.
 */
const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cachedDoctors });
    }

    const doctors = await Doctor.find().select('-__v').lean();
    cache.set(CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/doctors/:id
 * Toggles a doctor's availability and invalidates doctor cache.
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
    cache.del(CACHE_KEY);

    const doctorObj = doctor.toObject();
    delete doctorObj.__v;

    return res.status(200).json({ success: true, data: doctorObj });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDoctors, toggleAvailability };
