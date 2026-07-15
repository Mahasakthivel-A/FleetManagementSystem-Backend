# Fleet Management System Backend

This repository contains the Node.js and Express backend for the Fleet Management System. It exposes REST APIs for authentication, user management, vehicle operations, driver management, and order handling, and it connects to MongoDB through Mongoose.

## What this backend provides

- Authentication endpoints for registration and login
- JWT-based request protection for protected routes
- User profile and dashboard data endpoints
- Vehicle management APIs for adding, listing, and deleting vehicles
- Driver management APIs for driver creation, lookup, and updates
- Order management endpoints for creating and retrieving orders

## Tech stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JSON Web Tokens (JWT)
- CORS and dotenv

## Project structure

- Controls/: request handlers and business logic
- Models/: Mongoose schemas and models
- Routes/: API route definitions
- server.js: Express app entry point

## Setup

1. Install dependencies
   ```bash
   npm install
   ```

2. Create an environment file
   ```bash
   cp .env.example .env
   ```

3. Update the variables in .env
   - PORT: the port for the server
   - MONGO_URI: your MongoDB connection string
   - JWT_SECRET: secret used for JWT signing

4. Start the server
   ```bash
   npm start
   ```

The API is served under the /api prefix, for example:

- /api/auth/register
- /api/auth/login
- /api/vehicle/...
- /api/driver/...
- /api/order/...

## Notes

The current implementation uses a single user-based Mongo model and a lightweight API structure. It is suitable for a portfolio demo and can be extended with stronger validation, role-based access control, and dedicated schemas for vehicles, drivers, and orders.
