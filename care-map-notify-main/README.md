# Care Map Notify - Healthcare Management System

A comprehensive healthcare management system with medicine inventory tracking, healthcare facility management, and real-time alerts. Built with React, TypeScript, and a lightweight Node.js backend.

## 🚀 Features

### Frontend (React + TypeScript)

- **Medicine Inventory Management**: Track medicines, stock levels, expiry dates, and suppliers
- **Healthcare Facility Management**: Manage hospitals, pharmacies, and clinics with location data
- **Real-time Alerts**: Automated alerts for low stock, expiring medicines, and critical situations
- **Interactive Maps**: Visualize healthcare facilities on an interactive map
- **User Authentication**: Secure JWT-based authentication system
- **Responsive Design**: Modern UI with Tailwind CSS and shadcn/ui components
- **Tamil Language Support**: Localized interface for Tamil-speaking users

### Backend (Node.js + Express + SQLite)

- **Lightweight Database**: SQLite for easy deployment and management
- **RESTful API**: Clean, well-documented API endpoints
- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Admin, manager, and staff roles
- **Rate Limiting**: Built-in protection against abuse
- **CORS Support**: Configured for frontend integration
- **Automated Alerts**: Smart alert generation based on medicine status

## 🏗️ Architecture

```
care-map-notify/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── lib/            # API services and utilities
│   │   ├── contexts/       # React contexts (Auth, etc.)
│   │   └── hooks/          # Custom React hooks
│   └── package.json
├── backend/                 # Node.js backend API
│   ├── routes/             # API route handlers
│   ├── database/           # Database initialization
│   ├── middleware/         # Express middleware
│   └── package.json
└── README.md
```

## 🛠️ Technology Stack

### Frontend

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI component library
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **Lucide React** - Icons

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security headers

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### 1. Clone the Repository

```bash
git clone <repository-url>
cd care-map-notify
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Set up environment variables
cp env.example .env
# Edit .env with your configuration

# Initialize the database
npm run init-db

# Start the backend server
npm run dev
```

The backend will start on `http://localhost:3001`

### 3. Frontend Setup

```bash
# Navigate to frontend directory (root directory)
cd ..

# Install dependencies
npm install

# Set up environment variables
cp env.example .env
# Edit .env with your configuration

# Start the frontend development server
npm run dev
```

The frontend will start on `http://localhost:5173`

### 4. Access the Application

1. Open your browser and go to `http://localhost:5173`
2. Use the demo credentials:
   - **Email:** admin@caremap.com
   - **Password:** admin123

## 📊 Default Data

The system comes with pre-loaded data:

### Medicines

- Paracetamol 500mg (Pain Relief)
- Amoxicillin 250mg (Antibiotic)
- Ibuprofen 400mg (Pain Relief)
- Aspirin 75mg (Cardiovascular)
- Metformin 500mg (Diabetes)

### Healthcare Facilities (Chennai, Tamil Nadu)

- Apollo Hospitals, Greams Road
- Fortis Malar Hospital
- MedPlus Pharmacy - T. Nagar
- Apollo Pharmacy - Anna Nagar
- Government General Hospital
- And more...

## 🔧 Configuration

### Backend Environment Variables

```env
PORT=3001
NODE_ENV=development
DB_PATH=./data/caremap.db
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h
FRONTEND_URL=http://localhost:5173
```

### Frontend Environment Variables

```env
VITE_API_URL=http://localhost:3001/api
VITE_APP_NAME=Care Map Notify
```

## 📡 API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/verify` - Verify JWT token
- `POST /api/auth/refresh` - Refresh JWT token

### Medicines

- `GET /api/medicines` - Get all medicines
- `POST /api/medicines` - Create new medicine
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Delete medicine
- `PATCH /api/medicines/:id/stock` - Update stock

### Healthcare Facilities

- `GET /api/facilities` - Get all facilities
- `GET /api/facilities/nearby` - Get nearby facilities
- `POST /api/facilities` - Create new facility
- `PUT /api/facilities/:id` - Update facility

### Alerts

- `GET /api/alerts` - Get user alerts
- `POST /api/alerts` - Create new alert
- `PATCH /api/alerts/:id/read` - Mark as read
- `POST /api/alerts/generate-medicine-alerts` - Generate alerts

## 🔐 Authentication & Security

- **JWT Tokens**: Secure authentication with configurable expiration
- **Password Hashing**: bcrypt for secure password storage
- **Rate Limiting**: Protection against abuse (100 requests/15 minutes)
- **CORS**: Configured for secure cross-origin requests
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Protection**: Parameterized queries

## 🎨 UI Components

The application uses a modern design system with:

- **shadcn/ui**: High-quality, accessible components
- **Tailwind CSS**: Utility-first CSS framework
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Mode**: Theme switching support
- **Accessibility**: WCAG compliant components

## 📱 Key Features

### Medicine Management

- Add, edit, and delete medicines
- Track stock levels and expiry dates
- Automatic status updates (good, low, expiring, expired)
- Supplier and batch number tracking
- Price and location management

### Healthcare Facilities

- Comprehensive facility database
- Location-based search and filtering
- Real-time availability status
- Service listings and ratings
- Contact information management

### Alert System

- Automated low stock alerts
- Expiry date warnings
- Critical stock notifications
- Custom alert creation
- Alert history and management

### User Management

- Role-based access control
- User preferences and settings
- Profile management
- Password change functionality

## 🚀 Deployment

### Backend Deployment

1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure proper `FRONTEND_URL`
4. Set up process management (PM2, systemd)
5. Configure reverse proxy (nginx, Apache)
6. Set up SSL/TLS certificates

### Frontend Deployment

1. Build the application: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure environment variables
4. Set up proper CORS headers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Check the documentation
- Create an issue in the repository
- Contact the development team

## 🔮 Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Advanced analytics and reporting
- [ ] Integration with external APIs
- [ ] Multi-language support
- [ ] Advanced user roles and permissions
- [ ] Real-time notifications
- [ ] Barcode scanning for medicines
- [ ] Automated reordering system
- [ ] Integration with pharmacy management systems

---

**Care Map Notify** - Streamlining healthcare management with modern technology.
