# Care Map Backend

A lightweight Node.js/Express backend for the Care Map Notify healthcare management system.

## Features

- **SQLite Database**: Lightweight, file-based database perfect for small to medium applications
- **JWT Authentication**: Secure token-based authentication
- **RESTful API**: Clean, well-structured API endpoints
- **Medicine Management**: Full CRUD operations for medicine inventory
- **Healthcare Facilities**: Manage hospitals, pharmacies, and clinics
- **Alert System**: Automated alerts for low stock, expiring medicines, etc.
- **User Management**: Role-based access control (admin, manager, staff)
- **Rate Limiting**: Built-in protection against abuse
- **CORS Support**: Configured for frontend integration

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. **Install dependencies:**

   ```bash
   cd backend
   npm install
   ```

2. **Set up environment variables:**

   ```bash
   cp env.example .env
   ```

   Edit `.env` file with your configuration:

   ```env
   PORT=3001
   NODE_ENV=development
   DB_PATH=./data/caremap.db
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRES_IN=24h
   FRONTEND_URL=http://localhost:5173
   ```

3. **Initialize the database:**

   ```bash
   npm run init-db
   ```

4. **Start the server:**

   ```bash
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

The server will start on `http://localhost:3001` (or your configured PORT).

## API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/verify` - Verify JWT token
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout

### Medicines

- `GET /api/medicines` - Get all medicines (with filtering and pagination)
- `GET /api/medicines/:id` - Get medicine by ID
- `POST /api/medicines` - Create new medicine
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Delete medicine
- `PATCH /api/medicines/:id/stock` - Update medicine stock
- `GET /api/medicines/stats/overview` - Get medicine statistics

### Healthcare Facilities

- `GET /api/facilities` - Get all facilities
- `GET /api/facilities/:id` - Get facility by ID
- `POST /api/facilities` - Create new facility
- `PUT /api/facilities/:id` - Update facility
- `DELETE /api/facilities/:id` - Delete facility
- `GET /api/facilities/nearby` - Get facilities near location
- `PATCH /api/facilities/:id/availability` - Update facility availability
- `GET /api/facilities/stats/overview` - Get facility statistics

### Alerts

- `GET /api/alerts` - Get all alerts for user
- `GET /api/alerts/:id` - Get alert by ID
- `POST /api/alerts` - Create new alert
- `PATCH /api/alerts/:id/read` - Mark alert as read
- `PATCH /api/alerts/read-all` - Mark all alerts as read
- `DELETE /api/alerts/:id` - Delete alert
- `POST /api/alerts/generate-medicine-alerts` - Generate medicine-related alerts
- `GET /api/alerts/stats/overview` - Get alert statistics

### Users

- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/preferences` - Update user preferences
- `PUT /api/users/password` - Change password
- `GET /api/users` - Get all users (admin only)
- `POST /api/users` - Create new user (admin only)
- `PUT /api/users/:id` - Update user (admin only)
- `DELETE /api/users/:id` - Delete user (admin only)
- `GET /api/users/stats/overview` - Get user statistics (admin only)

## Database Schema

### Users Table

- `id` - Primary key
- `name` - User's full name
- `email` - Unique email address
- `password_hash` - Hashed password
- `role` - User role (admin, manager, staff)
- `preferences` - JSON string of user preferences
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Medicines Table

- `id` - Primary key
- `name` - Medicine name
- `category` - Medicine category
- `stock` - Current stock quantity
- `expiry` - Expiry date
- `status` - Status (good, low, expiring, expired)
- `location` - Storage location
- `price` - Unit price
- `supplier` - Supplier name
- `batch_number` - Batch number
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Facilities Table

- `id` - Primary key
- `name` - Facility name
- `type` - Facility type (hospital, pharmacy, clinic)
- `address` - Full address
- `phone` - Contact phone
- `hours` - Operating hours
- `rating` - Average rating
- `distance` - Distance from reference point
- `latitude` - GPS latitude
- `longitude` - GPS longitude
- `available` - Availability status
- `services` - JSON array of services
- `website` - Website URL
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Alerts Table

- `id` - Primary key
- `title` - Alert title
- `message` - Alert message
- `type` - Alert type (warning, danger, success, info)
- `read` - Read status
- `medicine_id` - Related medicine ID (optional)
- `facility_id` - Related facility ID (optional)
- `user_id` - User ID (foreign key)
- `created_at` - Creation timestamp

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Default Admin User

- **Email:** admin@caremap.com
- **Password:** admin123
- **Role:** admin

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error message description"
}
```

Common HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

The API includes rate limiting to prevent abuse:

- Default: 100 requests per 15 minutes per IP
- Configurable via environment variables

## CORS Configuration

CORS is configured to allow requests from the frontend URL specified in `FRONTEND_URL` environment variable.

## Development

### Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm run init-db` - Initialize database with default data

### File Structure

```
backend/
├── database/
│   └── init.js          # Database initialization
├── middleware/
│   └── auth.js          # Authentication middleware
├── routes/
│   ├── auth.js          # Authentication routes
│   ├── medicines.js     # Medicine management routes
│   ├── facilities.js    # Healthcare facility routes
│   ├── alerts.js        # Alert system routes
│   └── users.js         # User management routes
├── scripts/
│   └── init-database.js # Database initialization script
├── data/                # SQLite database files
├── server.js            # Main server file
├── package.json
└── README.md
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure proper `FRONTEND_URL`
4. Set up process management (PM2, systemd, etc.)
5. Configure reverse proxy (nginx, Apache)
6. Set up SSL/TLS certificates
7. Configure database backups

## Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens have expiration times
- Rate limiting prevents abuse
- CORS is properly configured
- Input validation on all endpoints
- SQL injection protection via parameterized queries

## Support

For issues and questions, please check the main project documentation or create an issue in the project repository.
