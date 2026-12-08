const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { appointmentEmitter } = require('../events/appointmentEvents');

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

/**
 * POST /api/v1/appointments
 * Books a new appointment for the authenticated patient.
 */
const bookAppointment = async (req, res, next) => {
  try {
    const patientId = req.user.id;
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    if (doctor.isAvailable !== true) {
      return res.status(400).json({
        success: false,
        message: 'Doctor is currently unavailable',
      });
    }

    const appointmentDate = new Date(new Date(date).toISOString().split('T')[0]);

    const existing = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Slot already taken',
      });
    }

    const fee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointmentNo = 'MS' + Date.now() + Math.floor(Math.random() * 1000);

    const appointment = new Appointment({
      appointmentNo,
      patientId,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
    });

    await appointment.save();

    appointmentEmitter.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    const appointmentObj = appointment.toObject();
    delete appointmentObj.__v;

    return res.status(201).json({
      success: true,
      data: appointmentObj,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate appointment conflict',
      });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages,
      });
    }

    return next(error);
  }
};

/**
 * GET /api/v1/appointments/my
 * Returns all appointments for the authenticated patient, newest first.
 */
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization')
      .select('-__v')
      .lean();

    return res.status(200).json({
      success: true,
      data: appointments,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Cancels a booked appointment owned by the authenticated patient.
 */
const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
    }

    const appointment = await Appointment.findById(id).select('-__v');
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked appointments can be cancelled',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    const appointmentObj = appointment.toObject();
    delete appointmentObj.__v;

    return res.status(200).json({
      success: true,
      data: appointmentObj,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/appointments/:id/status
 * Advances appointment status strictly in forward order.
 */
const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment ID' });
    }

    const appointment = await Appointment.findById(id).select('-__v');
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const currentIndex = STATUS_FLOW.indexOf(appointment.status);
    if (currentIndex === -1 || STATUS_FLOW[currentIndex + 1] !== status) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status transition',
      });
    }

    appointment.status = status;
    await appointment.save();

    appointmentEmitter.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    const appointmentObj = appointment.toObject();
    delete appointmentObj.__v;

    return res.status(200).json({
      success: true,
      data: appointmentObj,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateStatus,
};
