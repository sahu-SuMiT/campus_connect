require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

const Student = require('../models/Student');
const College = require('../models/College');
const Company = require('../models/Company');
const Employee = require('../models/Employee');

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/campus_connect';

const verifyData = async () => {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('Connected to MongoDB');

    console.log(`Colleges: ${await College.countDocuments()}`);
    console.log(`Companies: ${await Company.countDocuments()}`);
    console.log(`Employees: ${await Employee.countDocuments()}`);
    console.log(`Students: ${await Student.countDocuments()}`);

  } catch (error) {
    console.error('Error:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

verifyData(); 