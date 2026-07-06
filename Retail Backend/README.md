# Retail Analytics Backend

Backend API for the Retail Analytics Dashboard with MongoDB Atlas integration.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   cd "Retail Backend"
   npm install
   ```

2. **Configure MongoDB Atlas**
   - Create a MongoDB Atlas account at https://www.mongodb.com/atlas
   - Create a new cluster
   - Get your connection string
   - Update `.env` file with your MongoDB URI:
     ```
     MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/retail-analytics?retryWrites=true&w=majority
     ```

3. **Environment Variables**
   Update `.env` file:
   ```
   MONGODB_URI=your-mongodb-atlas-connection-string
   JWT_SECRET=your-super-secret-jwt-key-here
   PORT=5000
   NODE_ENV=development
   ```

4. **Start the Server**
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Data Management
- `POST /api/data/upload` - Upload retail data
- `GET /api/data/user-data` - Get user's data
- `DELETE /api/data/user-data` - Delete user's data

### Health Check
- `GET /api/health` - Server health status

## Frontend Integration

Update your frontend API calls to point to `http://localhost:5000/api`