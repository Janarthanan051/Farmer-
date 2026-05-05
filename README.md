# 🌾 FarmConnect - Agricultural Logistics Platform

FarmConnect is a modern web application that connects farmers with truck drivers for land cultivation services. The platform enables farmers to post cultivation jobs and drivers to find and apply for work opportunities in their area.

## 🚀 Features

### For Farmers
- **Post Cultivation Jobs** - Create detailed job listings for various farming activities
- **Browse Driver Profiles** - Find qualified drivers with ratings and experience
- **Real-time Tracking** - Monitor job progress and receive updates
- **Secure Payments** - Handle transactions safely through the platform
- **Job Management** - Track all posted jobs and their status

### For Drivers
- **Browse Available Jobs** - Find cultivation opportunities near you
- **Apply for Jobs** - Submit applications with proposed pricing
- **Progress Updates** - Report work progress with photos and notes
- **Earnings Tracking** - Monitor completed jobs and earnings
- **Profile Management** - Build your reputation through ratings

### Platform Features
- **Real-time Notifications** - Socket.io integration for live updates
- **Location-based Matching** - Find jobs and drivers nearby
- **Rating System** - Build trust through user reviews
- **Mobile Responsive** - Works seamlessly on all devices
- **Secure Authentication** - JWT-based security system

## 🛠 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React.js** - User interface
- **Material-UI** - Component library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Leaflet** - Maps integration

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16.0 or higher)
- **MongoDB** (v5.0 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/farmconnect.git
cd farmconnect
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install

# Return to root directory
cd ..
```

### 3. Environment Setup

Create a `.env` file in the `server` directory:
```bash
cd server
cp .env.example .env
```

Update the `.env` file with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/farmconnect
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```bash
# If MongoDB is installed as a service
net start MongoDB

# Or run manually
mongod --dbpath "C:\data\db"
```

**macOS/Linux:**
```bash
# Using Homebrew (macOS)
brew services start mongodb/brew/mongodb-community

# Using systemd (Linux)
sudo systemctl start mongod
```

### 5. Run the Application

From the root directory, start both server and client:
```bash
npm run dev
```

This will start:
- **Backend server** at `http://localhost:5000`
- **Frontend client** at `http://localhost:3000`

### 6. Access the Application

Open your browser and navigate to `http://localhost:3000`

## 📱 Development

### Available Scripts

In the project root directory:

```bash
# Start both client and server in development mode
npm run dev

# Start only the server
npm run server

# Start only the client
npm run client

# Install all dependencies
npm run install-all

# Build for production
npm run build

# Start in production mode
npm start
```

### VS Code Tasks

The project includes VS Code tasks for easy development:

1. **Start FarmConnect Development** - Runs both client and server
2. Use `Ctrl+Shift+P` (Windows/Linux) or `Cmd+Shift+P` (macOS)
3. Type "Tasks: Run Task" and select "Start FarmConnect Development"

## 🔧 Project Structure

```
farmconnect/
├── client/                 # React frontend application
│   ├── public/            # Public assets
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React Context providers
│   │   └── App.js         # Main App component
│   └── package.json
├── server/                # Node.js backend application
│   ├── models/           # MongoDB models
│   ├── routes/           # Express route handlers
│   ├── middleware/       # Custom middleware
│   └── server.js         # Main server file
├── package.json          # Root package.json
└── README.md
```

## 🔐 Authentication

The platform uses JWT (JSON Web Tokens) for authentication:

1. **Registration** - Users register as either farmers or drivers
2. **Login** - Credentials are verified and JWT token is issued
3. **Protected Routes** - Token is required for accessing user-specific features
4. **Role-based Access** - Different features for farmers vs drivers

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Jobs
- `GET /api/jobs` - Get jobs (filtered by user role)
- `POST /api/jobs` - Create new job (farmers only)
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs/:id/apply` - Apply for job (drivers only)
- `PUT /api/jobs/:id/applications/:appId` - Accept/reject application
- `PUT /api/jobs/:id/progress` - Update job progress

### Farmers
- `GET /api/farmers/dashboard` - Farmer dashboard stats
- `GET /api/farmers/profile` - Farmer profile

### Drivers
- `GET /api/drivers/dashboard` - Driver dashboard stats
- `GET /api/drivers/available-jobs` - Available jobs for drivers
- `GET /api/drivers/applications` - Driver's job applications

## 🔄 Real-time Features

The application uses Socket.io for real-time updates:

- **New Job Notifications** - Drivers receive notifications about new jobs
- **Application Updates** - Farmers get notified about job applications  
- **Progress Updates** - Real-time job progress tracking
- **Status Changes** - Live updates when job status changes

## 🎨 UI/UX Features

- **Responsive Design** - Works on desktop, tablet, and mobile
- **Material Design** - Modern, clean interface using Material-UI
- **Interactive Maps** - Location visualization using Leaflet
- **Status Indicators** - Color-coded job status badges
- **Search & Filters** - Easy job discovery and filtering
- **Progress Tracking** - Visual progress indicators

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
MONGODB_URI=mongodb://your-production-db-url
JWT_SECRET=your-production-jwt-secret
CLIENT_URL=https://your-frontend-domain.com
PORT=5000
```

### Build for Production

```bash
# Build the client
cd client
npm run build

# Start the production server
cd ../server
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-username/farmconnect/issues) page
2. Create a new issue with detailed information
3. Contact the development team

## 🔮 Future Enhancements

- [ ] **Mobile App** - React Native mobile application
- [ ] **Payment Integration** - Stripe/PayPal integration
- [ ] **Advanced Analytics** - Detailed reporting and insights
- [ ] **Machine Learning** - Job matching optimization
- [ ] **Multi-language Support** - Internationalization
- [ ] **Weather Integration** - Weather-based job recommendations
- [ ] **Equipment Tracking** - GPS tracking for farm equipment
- [ ] **Video Calls** - In-app communication features

---

Built with ❤️ for the farming community