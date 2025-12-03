/**
 * Main Server File
 * Sets up Express server with MongoDB connection
 */

// Runtime imports - actual code that runs
import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js'; // .js extension required for ES modules
import taskRoutes from './routes/taskRoutes.js';

// Type-only imports - removed at compile time, only used for TypeScript checking
import type { Application, Request, Response } from 'express';

// Load environment variables from .env file into process.env
dotenv.config();

// Initialize MongoDB connection
connectDB();

// Create Express application instance
const app: Application = express();

// Middleware: Parse incoming JSON requests
// This allows us to access req.body in our routes
app.use(express.json());

// --- ROUTES ---
app.use('/api/tasks', taskRoutes);

// Test Route: Verify server is running
app.get('/', (req: Request, res: Response) => {
  res.send('API is running with TypeScript');
});

// Set port from environment variable or default to 5000
const PORT = process.env.PORT || 5000;

// Start server and listen on specified port
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});