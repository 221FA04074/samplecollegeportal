require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const PDFDocument = require('pdfkit');
const { connectDB, User, Admin, CredentialApplication } = require('./memory-db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Connect to database
connectDB();

// Utility functions
function generateGridValues() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const gridValues = [];
  
  for (let i = 0; i < 4; i++) {
    let value = '';
    for (let j = 0; j < 4; j++) {
      value += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    gridValues.push(value);
  }
  
  return gridValues;
}

function generateRandomPassword() {
  const capitals = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const specials = '!@#$%^&*()';
  
  let password = capitals[Math.floor(Math.random() * capitals.length)]; // Start with capital
  
  // Add at least one special character
  password += specials[Math.floor(Math.random() * specials.length)];
  
  // Fill remaining characters (max 14 total, so 12 more)
  const allChars = capitals + lowercase + numbers + specials;
  const remainingLength = Math.floor(Math.random() * 11) + 2; // 2-12 more chars
  
  for (let i = 0; i < remainingLength; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  return password.slice(0, 14); // Ensure max 14 characters
}

function validatePassword(password) {
  if (password.length < 6 || password.length > 14) return false;
  if (!/^[A-Z]/.test(password)) return false; // Must start with capital
  if (!/[!@#$%^&*()]/.test(password)) return false; // Must contain special char
  return true;
}

function validateEmail(email) {
  return email.includes('@gmail.com');
}

function validatePhone(phone) {
  return /^\d{10}$/.test(phone);
}

// Middleware to check IP whitelist
function checkIPWhitelist(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  User.findById(req.session.userId)
    .then(user => {
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }
      
      if (user.ipWhitelist && user.ipWhitelist.length > 0) {
        const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || '127.0.0.1';
        const normalizedIP = clientIP.replace('::ffff:', ''); // Remove IPv6 prefix
        
        // For development, allow localhost connections
        const allowedIPs = [...user.ipWhitelist, '127.0.0.1', '::1', 'localhost'];
        
        if (!allowedIPs.includes(normalizedIP) && !allowedIPs.includes(clientIP)) {
          return res.status(403).json({ error: 'Access denied - IP not in whitelist' });
        }
      }
      
      req.user = user;
      next();
    })
    .catch(err => {
      res.status(500).json({ error: 'Server error' });
    });
}

// Routes

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/user-entry', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'user-entry.html'));
});

app.get('/admin-entry', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-entry.html'));
});

app.get('/user-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'user-dashboard.html'));
});

app.get('/admin-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
});

// User API endpoints
app.post('/api/user/register', async (req, res) => {
  try {
    const { name, username, email, phoneNumber, password } = req.body;
    
    // Validation
    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Email must contain @gmail.com' });
    }
    
    if (!validatePhone(phoneNumber)) {
      return res.status(400).json({ error: 'Phone number must be exactly 10 digits' });
    }
    
    if (!validatePassword(password)) {
      return res.status(400).json({ 
        error: 'Password must start with capital letter, contain special character, and be 6-14 characters long' 
      });
    }
    
    // Check for existing user
    const existingUser = await User.findOne({
      $or: [{ username }, { email }, { phoneNumber }]
    });
    
    if (existingUser) {
      return res.status(400).json({ error: 'Username, email, or phone number already exists' });
    }
    
    // Generate grid values
    const gridValues = generateGridValues();
    
    // Create user
    const user = new User({
      name,
      username,
      email,
      phoneNumber,
      password,
      gridValues,
      approved: false
    });
    
    await user.save();
    
    res.json({
      message: 'Registration successful! Please download your grid values.',
      userId: user._id,
      gridValues
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.get('/api/user/:id/download-grids', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Create PDF
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="grid-values-${user.username}.pdf"`);
    
    doc.pipe(res);
    
    doc.fontSize(20).text('Vignan Portal - Grid Values', 100, 100);
    doc.fontSize(14).text(`User: ${user.name}`, 100, 140);
    doc.fontSize(14).text(`Username: ${user.username}`, 100, 160);
    doc.fontSize(14).text(`Generated: ${new Date().toLocaleString()}`, 100, 180);
    
    doc.fontSize(16).text('Your Grid Values:', 100, 220);
    user.gridValues.forEach((grid, index) => {
      doc.fontSize(14).text(`Grid ${index + 1}: ${grid}`, 100, 250 + (index * 20));
    });
    
    doc.fontSize(12).text('Keep these values safe. You will need 2 of them to login.', 100, 350);
    
    doc.end();
    
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

app.post('/api/user/login', async (req, res) => {
  try {
    const { username, email, password, grid1, grid2 } = req.body;
    
    const user = await User.findOne({
      $or: [{ username }, { email }]
    });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Check grid values
    if (!user.gridValues.includes(grid1) || !user.gridValues.includes(grid2)) {
      return res.status(401).json({ error: 'Invalid grid values' });
    }
    
    if (!user.approved) {
      return res.status(401).json({ error: 'Your account is pending approval - wait for admin acceptance.' });
    }
    
    req.session.userId = user._id;
    req.session.userType = 'user';
    
    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/user/dashboard', checkIPWhitelist, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const credentialApp = await CredentialApplication.findOne({ userId: user._id });
    
    res.json({
      user: {
        name: user.name,
        username: user.username,
        email: user.email,
        credentialsApplied: user.credentialsApplied,
        ipWhitelist: user.ipWhitelist || []
      },
      credentialApplication: credentialApp
    });
    
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

app.post('/api/user/apply-credentials', checkIPWhitelist, async (req, res) => {
  try {
    const { name, registrationNumber, branch, year, email, collegeEmail } = req.body;
    
    const existingApp = await CredentialApplication.findOne({ userId: req.session.userId });
    if (existingApp) {
      return res.status(400).json({ error: 'Credential application already submitted' });
    }
    
    const credentialApp = new CredentialApplication({
      userId: req.session.userId,
      name,
      registrationNumber,
      branch,
      year,
      email,
      collegeEmail
    });
    
    await credentialApp.save();
    
    // Update user
    await User.findByIdAndUpdate(req.session.userId, { credentialsApplied: true });
    
    res.json({ message: 'Credential application submitted successfully' });
    
  } catch (error) {
    console.error('Credential application error:', error);
    res.status(500).json({ error: 'Failed to submit application' });
  }
});

app.post('/api/user/set-ips', checkIPWhitelist, async (req, res) => {
  try {
    const { ip1, ip2, ip3 } = req.body;
    const ipWhitelist = [ip1, ip2, ip3].filter(ip => ip && ip.trim());
    
    if (ipWhitelist.length !== 3) {
      return res.status(400).json({ error: 'Please provide exactly 3 IP addresses' });
    }
    
    await User.findByIdAndUpdate(req.session.userId, { ipWhitelist });
    
    res.json({ message: 'IP addresses updated successfully' });
    
  } catch (error) {
    console.error('IP update error:', error);
    res.status(500).json({ error: 'Failed to update IP addresses' });
  }
});

// Admin API endpoints
app.post('/api/admin/register', async (req, res) => {
  try {
    const { name, username, email, phoneNumber, password } = req.body;
    
    // Validation
    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Email must contain @gmail.com' });
    }
    
    if (!validatePhone(phoneNumber)) {
      return res.status(400).json({ error: 'Phone number must be exactly 10 digits' });
    }
    
    if (!validatePassword(password)) {
      return res.status(400).json({ 
        error: 'Password must start with capital letter, contain special character, and be 6-14 characters long' 
      });
    }
    
    // Check for existing admin
    const existingAdmin = await Admin.findOne({
      $or: [{ username }, { email }]
    });
    
    if (existingAdmin) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    
    const admin = new Admin({
      name,
      username,
      email,
      phoneNumber,
      password,
      role: 'registered'
    });
    
    await admin.save();
    
    res.json({ message: 'Admin registration successful' });
    
  } catch (error) {
    console.error('Admin registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    const admin = await Admin.findOne({
      $or: [{ username }, { email }]
    });
    
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    req.session.adminId = admin._id;
    req.session.userType = 'admin';
    
    res.json({
      message: 'Login successful',
      admin: {
        id: admin._id,
        name: admin.name,
        username: admin.username,
        email: admin.email,
        role: admin.role
      }
    });
    
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/admin/notifications', async (req, res) => {
  try {
    if (!req.session.adminId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const pendingUsers = await User.find({ approved: false });
    res.json(pendingUsers);
    
  } catch (error) {
    console.error('Notifications error:', error);
    res.status(500).json({ error: 'Failed to load notifications' });
  }
});

app.post('/api/admin/notifications/:userId/accept', async (req, res) => {
  try {
    if (!req.session.adminId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    
    await User.findByIdAndUpdate(req.params.userId, { approved: true });
    res.json({ message: 'User approved successfully' });
    
  } catch (error) {
    console.error('User approval error:', error);
    res.status(500).json({ error: 'Failed to approve user' });
  }
});

app.post('/api/admin/notifications/:userId/decline', async (req, res) => {
  try {
    if (!req.session.adminId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    
    await User.findByIdAndDelete(req.params.userId);
    res.json({ message: 'User declined and removed' });
    
  } catch (error) {
    console.error('User decline error:', error);
    res.status(500).json({ error: 'Failed to decline user' });
  }
});

app.get('/api/admin/credentials', async (req, res) => {
  try {
    if (!req.session.adminId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const pendingCredentials = await CredentialApplication.find({ status: 'pending' })
      .populate('userId', 'name username email');
    
    res.json(pendingCredentials);
    
  } catch (error) {
    console.error('Credentials error:', error);
    res.status(500).json({ error: 'Failed to load credentials' });
  }
});

app.post('/api/admin/credentials/:appId/accept', async (req, res) => {
  try {
    if (!req.session.adminId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const generatedPassword = generateRandomPassword();
    
    await CredentialApplication.findByIdAndUpdate(req.params.appId, {
      status: 'accepted',
      adminId: req.session.adminId,
      generatedPassword
    });
    
    res.json({ 
      message: 'Credential application accepted',
      generatedPassword
    });
    
  } catch (error) {
    console.error('Credential acceptance error:', error);
    res.status(500).json({ error: 'Failed to accept credential application' });
  }
});

app.post('/api/admin/credentials/:appId/decline', async (req, res) => {
  try {
    if (!req.session.adminId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    
    await CredentialApplication.findByIdAndUpdate(req.params.appId, {
      status: 'declined',
      adminId: req.session.adminId
    });
    
    res.json({ message: 'Credential application declined' });
    
  } catch (error) {
    console.error('Credential decline error:', error);
    res.status(500).json({ error: 'Failed to decline credential application' });
  }
});

// Logout endpoint
app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.json({ message: 'Logged out successfully' });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to access the Vignan Portal`);
});