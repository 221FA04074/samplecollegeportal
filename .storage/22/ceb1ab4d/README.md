# Vignan Portal

A comprehensive user/admin registration and credential management system with grid-based authentication, PDF generation, and IP-restricted access.

## Features

- **User Registration & Login**: Grid-based two-factor authentication system
- **Admin Dashboard**: User approval workflow and credential management
- **PDF Generation**: Downloadable grid values for secure authentication
- **IP Whitelisting**: Restrict access to registered IP addresses
- **Credential System**: Application and approval workflow for user credentials
- **Session Management**: Secure session-based authentication

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Node.js + Express
- **Database**: In-memory storage (for demo - easily replaceable with MongoDB)
- **PDF Generation**: PDFKit
- **Authentication**: bcrypt + express-session

## Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Server**:
   ```bash
   npm start
   ```

3. **Access the Portal**:
   Open http://localhost:3000 in your browser

## Default Admin Accounts

The system comes pre-seeded with 4 default admin accounts:

- **admin1@example.com** / admin1 / Admin1!
- **admin2@example.com** / admin2 / Admin2!
- **admin3@example.com** / admin3 / Admin3!
- **admin4@example.com** / admin4 / Admin4!

## User Flow

### For Users:
1. **Register**: Click "User" → "Register" → Fill form → Download PDF with grid values
2. **Wait for Approval**: Admin must approve your registration
3. **Login**: Use username/email + password + 2 grid values from your PDF
4. **Apply for Credentials**: Submit credential application form
5. **Set IP Addresses**: Register 3 IP addresses for secure access
6. **Wait for Credential Approval**: Admin will generate your credentials

### For Admins:
1. **Login**: Use default credentials or register new admin account
2. **Approve Users**: Go to "Notifications" → Review and approve/decline user registrations
3. **Manage Credentials**: Go to "Credentials" → Review and approve/decline credential applications

## Validation Rules

- **Email**: Must contain @gmail.com
- **Phone**: Exactly 10 digits
- **Password**: Must start with capital letter, contain special character, max 14 characters
- **Grid Values**: 4 characters each (A-Z, 0-9)

## Security Features

- **Password Hashing**: bcrypt with salt rounds
- **Grid Authentication**: 2-factor authentication using random grid values
- **IP Whitelisting**: Access restricted to registered IP addresses
- **Session Management**: Secure session-based authentication
- **Input Validation**: Both frontend and backend validation

## API Endpoints

### User Endpoints:
- `POST /api/user/register` - User registration
- `POST /api/user/login` - User login with grid authentication
- `GET /api/user/dashboard` - User dashboard (IP-protected)
- `POST /api/user/apply-credentials` - Submit credential application
- `POST /api/user/set-ips` - Set IP whitelist
- `GET /api/user/:id/download-grids` - Download grid values PDF

### Admin Endpoints:
- `POST /api/admin/register` - Admin registration
- `POST /api/admin/login` - Admin login
- `GET /api/admin/notifications` - Get pending user registrations
- `POST /api/admin/notifications/:userId/accept` - Approve user
- `POST /api/admin/notifications/:userId/decline` - Decline user
- `GET /api/admin/credentials` - Get pending credential applications
- `POST /api/admin/credentials/:appId/accept` - Approve credentials
- `POST /api/admin/credentials/:appId/decline` - Decline credentials

## Development Notes

- Uses in-memory database for demo purposes (no MongoDB setup required)
- All passwords are securely hashed using bcrypt
- Grid values are randomly generated (4 chars each, A-Z + 0-9)
- IP checking includes localhost for development
- PDF generation creates downloadable grid value documents
- Session-based authentication with configurable expiry

## Production Deployment

For production use:
1. Replace in-memory database with MongoDB (use `database.js` instead of `memory-db.js`)
2. Set secure session secrets
3. Enable HTTPS
4. Configure proper IP detection for load balancers
5. Set up proper logging and monitoring

## File Structure

```
vignan-portal/
├── server.js              # Main Express server
├── memory-db.js           # In-memory database simulation
├── database.js            # MongoDB models (for production)
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables
├── public/
│   ├── index.html         # Landing page
│   ├── user-entry.html    # User registration/login
│   ├── admin-entry.html   # Admin registration/login
│   ├── user-dashboard.html # User dashboard
│   ├── admin-dashboard.html # Admin dashboard
│   ├── styles.css         # Global styles
│   └── script.js          # Frontend JavaScript
└── README.md              # This file
```