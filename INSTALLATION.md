# Digital Farm Management Portal - Complete Installation Guide

## 🚀 Quick Installation & Setup

### Step 1: Install Node.js
1. Download Node.js from https://nodejs.org/ (choose the LTS version)
2. Run the installer and follow the setup wizard
3. Restart your terminal/command prompt
4. Verify installation:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Set Up the Backend
```bash
# Navigate to backend directory
cd C:\Users\Sanjivani\biosecurity-farm-portal\backend

# Install dependencies
npm install

# Create environment file
copy .env.example .env

# Start the backend server
npm run dev
```

The backend will start on http://localhost:5000

### Step 3: Set Up the Frontend
Open a new terminal window:

```bash
# Navigate to frontend directory
cd C:\Users\Sanjivani\biosecurity-farm-portal\frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will start on http://localhost:3000

### Step 4: Access the Application
1. Open your browser and go to http://localhost:3000
2. Click "Sign up here" to create a new account
3. Fill in your details and select "Farmer" as the role
4. After registration, you'll be redirected to the dashboard

## 📱 MVP Features Available

### ✅ Currently Working:
- **User Registration & Login** - Create and authenticate user accounts
- **Farm Management** - Add, view, and manage farm profiles
- **Dashboard Overview** - Statistics and quick navigation
- **Sample Alerts** - View biosecurity alerts and notifications  
- **Mobile Responsive** - Works on desktop, tablet, and mobile devices

### 🚧 Placeholder Features (UI Only):
- **Risk Assessment** - Framework ready, questionnaires coming soon
- **Training Modules** - Course structure prepared, content being developed
- **Compliance Tracking** - Checklist system designed, implementation in progress

## 🎯 Getting Started Guide

1. **Register Your Account**
   - Use the registration form with valid email
   - Choose "Farmer" role for full features
   
2. **Add Your First Farm**
   - Go to "My Farms" section
   - Click "Add New Farm"
   - Fill in farm details (name, type: poultry/pig, location, etc.)
   
3. **Explore the Dashboard**
   - View your farm statistics
   - Check active alerts
   - Access quick actions
   
4. **Test Core Features**
   - Navigate through all menu items
   - Test responsive design on mobile
   - Verify all UI components load correctly

## 🛠️ Technical Architecture

### Backend (Node.js/Express)
- **Database**: SQLite (auto-created)
- **Authentication**: JWT tokens
- **API**: RESTful endpoints
- **Port**: 5000

### Frontend (React/Vite)
- **Framework**: React 18 with Material-UI
- **Build Tool**: Vite for fast development
- **State**: React Context for authentication
- **Port**: 3000

### Key Files:
- `backend/biosecurity.db` - SQLite database (auto-created)
- `backend/src/app.js` - Main Express application
- `frontend/src/App.jsx` - Main React application
- `frontend/src/pages/Dashboard.jsx` - Main dashboard component

## 🔧 Troubleshooting

### Common Issues:

1. **"npm not found" error**
   - Install Node.js from nodejs.org
   - Restart your terminal
   
2. **Port already in use**
   - Backend: Change PORT in `.env` file
   - Frontend: Change port in `vite.config.js`
   
3. **Database errors**
   - Delete `backend/biosecurity.db` file
   - Restart backend to recreate database
   
4. **CORS errors**
   - Ensure both backend and frontend are running
   - Check CLIENT_URL in backend `.env` file

### Development Commands:

```bash
# Backend
cd backend
npm run dev     # Start development server
npm start       # Start production server

# Frontend  
cd frontend
npm run dev     # Start development server
npm run build   # Build for production
npm run preview # Preview production build
```

## 📊 API Documentation

### Authentication Endpoints:
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Farm Management:
- `GET /api/farms` - List user's farms
- `POST /api/farms` - Create new farm  
- `GET /api/farms/:id` - Get specific farm
- `PUT /api/farms/:id` - Update farm
- `DELETE /api/farms/:id` - Delete farm

### System Information:
- `GET /api/health` - API health check
- `GET /api/compliance/alerts` - Get active alerts
- `GET /api/training` - Get training modules

## 🎨 Customization

### Theme Colors:
- Primary: Green (#2e7d32) - Agricultural theme
- Secondary: Orange (#f57c00) - Accent color

### Adding New Features:
1. Backend: Add routes in `backend/src/routes/`
2. Frontend: Add pages in `frontend/src/pages/`
3. Update navigation in `frontend/src/components/Layout.jsx`

## 🚀 Next Steps for Development

1. **Implement Risk Assessment**
   - Complete questionnaire logic
   - Add scoring algorithms
   - Create recommendation engine

2. **Build Training System**
   - Add video content support
   - Create interactive assessments  
   - Implement progress tracking

3. **Enhance Compliance**
   - Build checklist automation
   - Add reminder notifications
   - Create compliance reports

4. **Advanced Features**
   - Multi-language support
   - Advanced analytics dashboard
   - Integration with external systems

## 📞 Support

This MVP demonstrates the core architecture and user interface for the Digital Farm Biosecurity Portal. The foundation is solid and ready for feature expansion.

For questions or issues:
1. Check this installation guide
2. Review the troubleshooting section
3. Examine the code structure for implementation details

---

**MVP Status**: ✅ Complete and Ready for Demo
**Next Phase**: Feature Implementation and Content Development
