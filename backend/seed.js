require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');

const doctors = [
  {
    name: 'Dr. Priya Shah',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Amit Patel',
    specialization: 'Dermatology',
    consultationFee: 300,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Joshi',
    specialization: 'Orthopedics',
    consultationFee: 800,
    isAvailable: false,
  },
];

const seedDoctors = async () => {
  try {
    await connectDB();
    const existingCount = await Doctor.countDocuments();
    if (existingCount === 0) {
      await Doctor.insertMany(doctors);
    } else {
      console.log(`Doctors already present (${existingCount}); skipping duplicate insert.`);
    }
    console.log('Seeded successfully');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDoctors();
