require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hospital_appointments';

const sampleDoctors = [
  {
    name: 'Dr. Karthik Gowda',
    specialization: 'Cardiology',
    experience: 12,
    consultationFee: 800,
    availableTimings: ['09:00 AM', '10:00 AM', '11:00 AM', '04:00 PM'],
  },
  {
    name: 'Dr. Rakshitha Shetty',
    specialization: 'Dermatology',
    experience: 7,
    consultationFee: 500,
    availableTimings: ['10:00 AM', '11:30 AM', '02:00 PM', '05:00 PM'],
  },
  {
    name: 'Dr. Manjunath K',
    specialization: 'Pediatrics',
    experience: 9,
    consultationFee: 600,
    availableTimings: ['09:30 AM', '11:00 AM', '03:00 PM', '04:30 PM'],
  },
  {
    name: 'Dr. Ashwini M N',
    specialization: 'Orthopedics',
    experience: 15,
    consultationFee: 900,
    availableTimings: ['09:00 AM', '12:00 PM', '04:00 PM', '06:00 PM'],
  },
  {
    name: 'Dr. Darshan G',
    specialization: 'General Medicine',
    experience: 5,
    consultationFee: 400,
    availableTimings: ['09:00 AM', '10:30 AM', '01:00 PM', '05:30 PM'],
  },
  {
    name: 'Dr. Suma S',
    specialization: 'Gynecology',
    experience: 11,
    consultationFee: 750,
    availableTimings: ['09:30 AM', '11:00 AM', '02:30 PM', '05:00 PM'],
  },
  {
    name: 'Dr. Naveen Kumar H S',
    specialization: 'Neurology',
    experience: 14,
    consultationFee: 1000,
    availableTimings: ['10:00 AM', '12:00 PM', '04:00 PM', '06:00 PM'],
  },
  {
    name: 'Dr. Meghana R',
    specialization: 'ENT',
    experience: 6,
    consultationFee: 500,
    availableTimings: ['09:00 AM', '11:30 AM', '03:00 PM', '05:30 PM'],
  },
  {
    name: 'Dr. Chethan P',
    specialization: 'Ophthalmology',
    experience: 10,
    consultationFee: 650,
    availableTimings: ['09:30 AM', '11:00 AM', '02:00 PM', '04:30 PM'],
  },
  {
    name: 'Dr. Nandini K V',
    specialization: 'Cardiology',
    experience: 8,
    consultationFee: 700,
    availableTimings: ['10:30 AM', '01:00 PM', '03:30 PM', '05:00 PM'],
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI, {
      family: 4,
      serverSelectionTimeoutMS: 10000,
    });
    console.log('Connected to MongoDB for seeding...');

    // Seed Admin
    const adminEmail = 'admin@hospital.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Hospital Admin',
        email: adminEmail,
        password: hashedPassword,
        phone: '9999999999',
        role: 'admin',
      });
      console.log('Seeded admin user: admin@hospital.com / admin123');
    } else {
      console.log('Admin user already exists');
    }

    // Seed Sample Patient
    const patientEmail = 'patient@hospital.com';
    const existingPatient = await User.findOne({ email: patientEmail });
    if (!existingPatient) {
      const hashedPassword = await bcrypt.hash('patient123', 10);
      await User.create({
        name: 'Shivaraj',
        email: patientEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'patient',
      });
      console.log('Seeded patient user: patient@hospital.com / patient123');
    } else {
      console.log('Patient user already exists');
    }

    // Seed Doctors if empty
    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      await Doctor.insertMany(sampleDoctors);
      console.log(`Seeded ${sampleDoctors.length} sample doctors`);
    } else {
      console.log(`Doctors collection already has ${doctorCount} doctors`);
    }

    console.log('Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seed();
