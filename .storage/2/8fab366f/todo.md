# Vignan Portal MVP Implementation

## Core Files to Create:
1. **package.json** - Node.js dependencies and scripts
2. **server.js** - Main Express server with all API endpoints
3. **database.js** - MongoDB connection and models
4. **public/index.html** - Landing page with User/Admin buttons
5. **public/user-entry.html** - User registration/login page
6. **public/admin-entry.html** - Admin registration/login page
7. **public/user-dashboard.html** - User dashboard with credential application
8. **public/admin-dashboard.html** - Admin dashboard with notifications/credentials
9. **public/styles.css** - Shared CSS styling
10. **public/script.js** - Frontend JavaScript for all pages

## Key Features:
- User registration with 4-grid generation and PDF download
- Admin approval workflow for user registrations
- Grid-based login authentication (2 of 4 grids required)
- Credential application and approval system
- IP whitelist restriction (3 IPs per user)
- PDF generation for grid values
- MongoDB data storage with proper validation
- Session management and authentication

## Database Collections:
- users (with gridValues, ipWhitelist, approval status)
- admins (with 4 pre-seeded default accounts)
- credentialApplications (pending/accepted/declined status)

## Validation Rules:
- Phone: exactly 10 digits
- Email: must contain @gmail.com
- Password: start with capital, special char, max 14 chars
- Unique username, email, phone

## Security:
- bcrypt password hashing
- Session-based authentication
- IP-based access control
- Input validation on both frontend and backend