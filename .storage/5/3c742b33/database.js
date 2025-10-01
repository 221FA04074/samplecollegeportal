const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  approved: { type: Boolean, default: false },
  gridValues: [{ type: String }], // Array of 4 grid values
  ipWhitelist: [{ type: String }], // Array of 3 IP addresses
  credentialsApplied: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Admin Schema
const adminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['default', 'registered', 'super'], default: 'registered' },
  createdAt: { type: Date, default: Date.now }
});

// Credential Application Schema
const credentialApplicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  registrationNumber: { type: String, required: true },
  branch: { type: String, required: true },
  year: { type: String, required: true },
  email: { type: String, required: true },
  collegeEmail: { type: String, required: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  generatedPassword: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

adminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Password comparison methods
userSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

adminSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model('User', userSchema);
const Admin = mongoose.model('Admin', adminSchema);
const CredentialApplication = mongoose.model('CredentialApplication', credentialApplicationSchema);

// Database connection and seeding
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
    
    // Seed default admins
    await seedDefaultAdmins();
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

// Seed 4 default admin accounts
async function seedDefaultAdmins() {
  try {
    const adminCount = await Admin.countDocuments({ role: 'default' });
    
    if (adminCount === 0) {
      const defaultAdmins = [
        {
          name: 'Admin One',
          username: 'admin1',
          email: 'admin1@example.com',
          phoneNumber: '1234567890',
          password: 'Admin1!',
          role: 'default'
        },
        {
          name: 'Admin Two',
          username: 'admin2',
          email: 'admin2@example.com',
          phoneNumber: '1234567891',
          password: 'Admin2!',
          role: 'default'
        },
        {
          name: 'Admin Three',
          username: 'admin3',
          email: 'admin3@example.com',
          phoneNumber: '1234567892',
          password: 'Admin3!',
          role: 'default'
        },
        {
          name: 'Admin Four',
          username: 'admin4',
          email: 'admin4@example.com',
          phoneNumber: '1234567893',
          password: 'Admin4!',
          role: 'default'
        }
      ];

      await Admin.insertMany(defaultAdmins);
      console.log('Default admin accounts created successfully');
    }
  } catch (error) {
    console.error('Error seeding default admins:', error);
  }
}

module.exports = {
  connectDB,
  User,
  Admin,
  CredentialApplication
};