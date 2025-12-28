import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import dashboardRoutes from './routes/dashboard.js';
import competitorsRoutes from './routes/competitors.js';
import alertsRoutes from './routes/alerts.js';
import analyticsRoutes from './routes/analytics.js';
import authRoutes from './routes/auth.js';
import scrapeRoutes from './routes/scrape.js';

dotenv.config();

const app = express();

// Middleware - CORS with explicit configuration
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/competitors', competitorsRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/scrape', scrapeRoutes);

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB if MONGO_URI is provided
const MONGO_URI = process.env.MONGO_URI;
if (MONGO_URI) {
    try {
        await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('Connected to MongoDB');
    } catch (err) {
        console.error('Failed to connect to MongoDB:', err.message);
    }
} else {
    console.warn('MONGO_URI not set — running without MongoDB');
}

app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
});
