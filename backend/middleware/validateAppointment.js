const mongoose = require('mongoose');

const ALLOWED_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

/**
 * Validates appointment payload before any database query.
 */
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'Invalid doctorId' });
  }

  if (!date) {
    return res.status(400).json({ success: false, message: 'Date is required' });
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ success: false, message: 'Invalid date format' });
  }

  const appointmentDayUtc = new Date(parsedDate.toISOString().split('T')[0]);
  const todayUtc = new Date(new Date().toISOString().split('T')[0]);
  if (appointmentDayUtc < todayUtc) {
    return res.status(400).json({ success: false, message: 'Date cannot be in the past' });
  }

  if (!ALLOWED_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Invalid timeSlot' });
  }

  if (!ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Invalid visitType' });
  }

  return next();
};

module.exports = validateAppointment;
