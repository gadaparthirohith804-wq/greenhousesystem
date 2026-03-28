import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/greenhouse';

// Middleware
const corsOptions = {
    origin: '*', // For production flexibility
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));
app.use(express.json());

// Health Check for Deployment
app.get('/health', (req, res) => {
    res.status(200).send('OK');
});

// Routes
app.use('/api', apiRoutes);

// Database Readiness
console.log('Supabase Mode Active: Authenticating via Supabase profiles table.');

app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
});
