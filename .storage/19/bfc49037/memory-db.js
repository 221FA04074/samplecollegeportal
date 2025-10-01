const bcrypt = require('bcrypt');

// In-memory database simulation
const db = {
  users: [],
  admins: [],
  credentialApplications: [],
  sessions: new Map()
};

// User model simulation
class User {
  constructor(data) {
    this._id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.name = data.name;
    this.username = data.username;
    this.email = data.email;
    this.phoneNumber = data.phoneNumber;
    this.password = data.password;
    this.approved = data.approved || false;
    this.gridValues = data.gridValues || [];
    this.ipWhitelist = data.ipWhitelist || [];
    this.credentialsApplied = data.credentialsApplied || false;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  async save() {
    // Hash password if modified
    if (this.password && !this.password.startsWith('$2b$')) {
      this.password = await bcrypt.hash(this.password, 10);
    }
    
    // Check if user already exists (update) or create new
    const existingIndex = db.users.findIndex(u => u._id === this._id);
    if (existingIndex >= 0) {
      this.updatedAt = new Date();
      db.users[existingIndex] = this;
    } else {
      db.users.push(this);
    }
    return this;
  }

  async comparePassword(password) {
    return bcrypt.compare(password, this.password);
  }

  static async findOne(query) {
    return db.users.find(user => {
      if (query.$or) {
        return query.$or.some(condition => {
          return Object.keys(condition).every(key => user[key] === condition[key]);
        });
      }
      return Object.keys(query).every(key => user[key] === query[key]);
    });
  }

  static async find(query = {}) {
    return db.users.filter(user => {
      return Object.keys(query).every(key => user[key] === query[key]);
    });
  }

  static async findById(id) {
    return db.users.find(user => user._id === id);
  }

  static async findByIdAndUpdate(id, update) {
    const user = db.users.find(user => user._id === id);
    if (user) {
      Object.assign(user, update);
      user.updatedAt = new Date();
    }
    return user;
  }

  static async findByIdAndDelete(id) {
    const index = db.users.findIndex(user => user._id === id);
    if (index >= 0) {
      return db.users.splice(index, 1)[0];
    }
    return null;
  }

  static async countDocuments(query = {}) {
    return db.users.filter(user => {
      return Object.keys(query).every(key => user[key] === query[key]);
    }).length;
  }
}

// Admin model simulation
class Admin {
  constructor(data) {
    this._id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.name = data.name;
    this.username = data.username;
    this.email = data.email;
    this.phoneNumber = data.phoneNumber;
    this.password = data.password;
    this.role = data.role || 'registered';
    this.createdAt = new Date();
  }

  async save() {
    // Hash password if modified
    if (this.password && !this.password.startsWith('$2b$')) {
      this.password = await bcrypt.hash(this.password, 10);
    }
    
    const existingIndex = db.admins.findIndex(a => a._id === this._id);
    if (existingIndex >= 0) {
      db.admins[existingIndex] = this;
    } else {
      db.admins.push(this);
    }
    return this;
  }

  async comparePassword(password) {
    return bcrypt.compare(password, this.password);
  }

  static async findOne(query) {
    return db.admins.find(admin => {
      if (query.$or) {
        return query.$or.some(condition => {
          return Object.keys(condition).every(key => admin[key] === condition[key]);
        });
      }
      return Object.keys(query).every(key => admin[key] === query[key]);
    });
  }

  static async find(query = {}) {
    return db.admins.filter(admin => {
      return Object.keys(query).every(key => admin[key] === query[key]);
    });
  }

  static async findById(id) {
    return db.admins.find(admin => admin._id === id);
  }

  static async countDocuments(query = {}) {
    return db.admins.filter(admin => {
      return Object.keys(query).every(key => admin[key] === query[key]);
    }).length;
  }

  static async insertMany(admins) {
    const results = [];
    for (const adminData of admins) {
      const admin = new Admin(adminData);
      await admin.save();
      results.push(admin);
    }
    return results;
  }
}

// CredentialApplication model simulation
class CredentialApplication {
  constructor(data) {
    this._id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.userId = data.userId;
    this.name = data.name;
    this.registrationNumber = data.registrationNumber;
    this.branch = data.branch;
    this.year = data.year;
    this.email = data.email;
    this.collegeEmail = data.collegeEmail;
    this.status = data.status || 'pending';
    this.adminId = data.adminId;
    this.generatedPassword = data.generatedPassword;
    this.createdAt = new Date();
  }

  async save() {
    const existingIndex = db.credentialApplications.findIndex(c => c._id === this._id);
    if (existingIndex >= 0) {
      db.credentialApplications[existingIndex] = this;
    } else {
      db.credentialApplications.push(this);
    }
    return this;
  }

  static async findOne(query) {
    return db.credentialApplications.find(cred => {
      return Object.keys(query).every(key => cred[key] === query[key]);
    });
  }

  static async find(query = {}) {
    let results = db.credentialApplications.filter(cred => {
      return Object.keys(query).every(key => cred[key] === query[key]);
    });
    
    return {
      populate: function(field, select) {
        return results.map(cred => {
          if (field === 'userId' && cred.userId) {
            const user = db.users.find(u => u._id === cred.userId);
            if (user) {
              const populatedUser = {};
              if (select) {
                select.split(' ').forEach(field => {
                  populatedUser[field] = user[field];
                });
              } else {
                Object.assign(populatedUser, user);
              }
              return { ...cred, userId: populatedUser };
            }
          }
          return cred;
        });
      }
    };
  }

  static async findById(id) {
    return db.credentialApplications.find(cred => cred._id === id);
  }

  static async findByIdAndUpdate(id, update) {
    const cred = db.credentialApplications.find(cred => cred._id === id);
    if (cred) {
      Object.assign(cred, update);
    }
    return cred;
  }
}

// Database connection and seeding
async function connectDB() {
  try {
    console.log('Using in-memory database (no MongoDB required)');
    
    // Seed default admins
    await seedDefaultAdmins();
  } catch (error) {
    console.error('Database initialization error:', error);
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