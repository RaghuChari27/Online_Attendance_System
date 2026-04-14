const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@attendance.com' });

    if (adminExists) {
      console.log('Admin already exists');
      process.exit();
    }

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@attendance.com',
      password: 'admin123',
      role: 'admin',
    });

    const teacher = await User.create({
      name: 'Sarah Wilson',
      email: 'teacher@attendance.com',
      password: 'teacher123',
      role: 'teacher',
    });

    const student = await User.create({
      name: 'John Doe',
      email: 'student@attendance.com',
      password: 'student123',
      role: 'student',
    });

    console.log('Test users created successfully:');
    console.log('- Admin: admin@attendance.com / admin123');
    console.log('- Teacher: teacher@attendance.com / teacher123');
    console.log('- Student: student@attendance.com / student123');

    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedAdmin();
