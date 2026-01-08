# Biosecurity Farm Portal - Setup Guide

## Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Git (optional)

### Installation

1. **Clone or Download the Project**
   ```bash
   # If using git
   git clone <repository-url>
   cd biosecurity-farm-portal
   
   # Or extract the downloaded ZIP file
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   
   # Copy environment variables
   copy .env.example .env
   # Edit .env file with your preferred settings
   
   # Start the backend server
   npm run dev
   ```
   
   The backend will run on http://localhost:5000

3. **Setup Frontend** (in a new terminal window)
   ```bash
   cd frontend
   npm install
   
   # Start the development server
   npm run dev
   ```
   
   The frontend will run on http://localhost:3000

## Default Login Credentials

For testing the MVP, you can register a new account or use these sample credentials once created:

- **Username**: demo
- **Password**: demo123
- **Role**: Farmer

## Project Structure

```
biosecurity-farm-portal/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Authentication & middleware
│   │   └── app.js         # Express app configuration
│   ├── server.js          # Server entry point
│   └── package.json       # Backend dependencies
│
├── frontend/               # React application
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service functions
│   │   ├── context/       # React context (auth)
│   │   └── App.jsx        # Main app component
│   ├── package.json       # Frontend dependencies
│   └── vite.config.js     # Vite configuration
│
└── README.md              # Project documentation
```

## Core Features (MVP)

✅ **Implemented:**
- User authentication and registration
- Farm management (CRUD operations)
- Dashboard with overview statistics
- Basic alert system
- Mobile-responsive design
- Database setup with SQLite

🚧 **Planned for Future Releases:**
- Interactive risk assessment questionnaires
- Detailed training modules with video content
- Full compliance tracking system
- Multi-language support
- Advanced reporting and analytics

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Farms
- `GET /api/farms` - Get user's farms
- `POST /api/farms` - Create new farm
- `GET /api/farms/:id` - Get specific farm
- `PUT /api/farms/:id` - Update farm
- `DELETE /api/farms/:id` - Delete farm

### Training
- `GET /api/training` - Get training modules
- `GET /api/training/progress/user` - Get user's progress

### Compliance & Alerts
- `GET /api/compliance/summary` - Get compliance summary
- `GET /api/compliance/alerts` - Get active alerts

## Technology Stack

- **Backend**: Node.js, Express.js, SQLite, JWT authentication
- **Frontend**: React, Material-UI, Vite, Axios
- **Database**: SQLite (for MVP simplicity)
- **Styling**: Material-UI with custom theme

## Development Notes

- The database file (`biosecurity.db`) is created automatically
- Sample data is seeded for training modules and alerts
- All API endpoints require authentication except register/login
- The frontend uses Vite for faster development builds
- Material-UI provides responsive components out of the box

## Troubleshooting

1. **Port already in use**: Change the port in `.env` (backend) or `vite.config.js` (frontend)
2. **Database errors**: Delete `biosecurity.db` and restart the backend to recreate
3. **CORS issues**: Ensure backend is running and `CLIENT_URL` is correct in `.env`

## Next Steps

1. Add your first farm through the "My Farms" section
2. Explore the dashboard to see overview statistics  
3. Check the training modules for biosecurity education content
4. Review the compliance section for future development

For production deployment, consider:
- Using PostgreSQL or MySQL instead of SQLite
- Setting up proper environment variables
- Configuring HTTPS and security headers
- Adding proper logging and monitoring
