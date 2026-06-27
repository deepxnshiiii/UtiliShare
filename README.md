# UtiliShare - Community Resource Sharing Platform

**Beyond Buy/Sell** - Share tools, parking spaces, study rooms, and utilities within your community.

## 🌟 Overview

UtiliShare is a comprehensive community resource sharing platform that enables people to share underused resources like tools, parking spaces, study rooms, and event equipment. Built with sustainability and community trust at its core.

## ✨ Key Features

### Core Functionality

- 📦 **Resource Listing & Smart Categorization** - Share tools, parking, rooms, equipment, and more
- 📅 **Availability Calendar** - Daily/hourly booking with recurring availability
- 🗺️ **Location-Based Discovery** - Map-based search with radius filtering
- 🎫 **Digital Access Passes** - QR code-based temporary access
- ⭐ **Trust & Usage History** - Build reputation through successful transactions
- 💰 **Security Deposit Wallet** - Internal wallet for deposits and damage deductions

### Advanced Features

- 🔧 **Damage Reporting Workflow** - Non-anonymous damage tracking and resolution
- ⚖️ **Dispute Resolution System** - Community moderator-based resolution
- 🔄 **Resource Lifecycle Tracking** - Track usage, repairs, and sustainability
- 🛠️ **Repair & Maintenance Marketplace** - Connect with local vendors
- 🚚 **Logistics Support** - Delivery tracking for bulky items
- 🚨 **Emergency Resource Mode** - Priority access for urgent needs
- 🏘️ **Community Resource Pooling** - Society-level shared resources
- 🌱 **Sustainability Impact Dashboard** - Track environmental impact
- 🎮 **Gamification & Incentives** - Badges, streaks, and leaderboards

## 🏗️ Tech Stack

### Backend

- **Runtime**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Real-time**: Socket.io for live updates
- **Authentication**: JWT-based with role-based access control
- **File Upload**: Cloudinary integration
- **QR Codes**: QRCode library for access passes

### Frontend

- **Framework**: React.js with React Router
- **Build Tool**: Vite (fast HMR and optimized builds)
- **State Management**: Context API + React Hooks
- **Styling**: Tailwind CSS with responsive design
- **Maps**: Google Maps API integration
- **Real-time**: Socket.io client
- **HTTP Client**: Axios

### Additional Tools

- **Email**: Nodemailer for notifications
- **Cron Jobs**: node-cron for auto-expiry
- **Validation**: express-validator
- **Security**: bcryptjs, helmet, cors, express-rate-limit

## 👥 User Roles

- **Resource Owner** - List and manage resources
- **Borrower** - Request and use resources
- **Community Volunteer** - Help with logistics and support
- **Local Vendor** - Offer repair and maintenance services
- **Society Admin** - Manage community resources
- **Area Moderator** - Handle disputes and moderation
- **Emergency Requester** - Priority access for urgent needs

## 📁 Project Structure

```
UtiliShare/
├── backend/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   ├── uploads/         # File uploads
│   └── server.js        # Entry point
├── frontend/
│   ├── public/          # Static files
│   └── src/
│       ├── components/  # React components
│       ├── pages/       # Page components
│       ├── context/     # Context providers
│       ├── services/    # API services
│       ├── utils/       # Utility functions
│       └── App.js       # Root component
└── package.json
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd "Community Resource Sharing Platform"
```

2. **Install dependencies**

```bash
npm run install-all
```

3. **Configure environment variables**

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your configuration
```

4. **Start MongoDB**

```bash
# Make sure MongoDB is running on your system
mongod
```

5. **Run the application**

```bash
# Development mode (runs both frontend and backend)
npm run dev

# Or run separately:
# Backend: npm run server
# Frontend: npm run client (uses Vite dev server)
```

6. **Access the application**

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update` - Update user profile

### Resource Endpoints

- `GET /api/resources` - Get all resources (with filters)
- `POST /api/resources` - Create new resource
- `GET /api/resources/:id` - Get resource by ID
- `PUT /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource
- `GET /api/resources/nearby` - Location-based search

### Booking Endpoints

- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get user bookings
- `PUT /api/bookings/:id/accept` - Accept booking
- `PUT /api/bookings/:id/reject` - Reject booking
- `PUT /api/bookings/:id/complete` - Complete booking

### And many more endpoints for all features...

## 🗄️ Database Collections

- **users** - User accounts and profiles
- **resources** - Shared resources
- **bookings** - Resource bookings
- **reviews** - User reviews and ratings
- **deposits** - Security deposits
- **damageReports** - Damage reports
- **repairs** - Repair requests
- **disputes** - Dispute cases
- **logistics** - Delivery tracking
- **emergencyRequests** - Emergency requests
- **resourcePools** - Community pools
- **wallets** - User wallets
- **notifications** - User notifications
- **groups** - Community groups
- **insurancePlans** - Insurance records
- **sustainabilityStats** - Impact tracking

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control
- Request rate limiting
- CORS protection
- Helmet security headers
- Input validation and sanitization

## 🌱 Sustainability Impact

UtiliShare tracks and displays:

- Items reused
- CO₂ emissions saved
- Waste avoided
- Money saved collectively

## 🎮 Gamification

- Green badges for eco-friendly sharing
- Sharing streaks
- Community helper points
- Trust score leaderboards

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Development Team

Built with ❤️ for community sustainability and resource optimization.

## 🆘 Support

For issues and questions:

- Create an issue on GitHub
- Contact: support@UtiliShare.com

## 🎯 Future Enhancements

- Mobile app (React Native)
- AI-based resource recommendations
- Blockchain for trust verification
- Integration with smart locks
- AR for resource condition verification

---

**UtiliShare** - Share More, Waste Less, Build Community 🌍
