
/*jshint esversion: 8 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const searchRoutes = require('./routes/searchRoutes');

const logger = require('./logger');
const connectToDatabase = require('./models/db');

// Route files
const giftRoutes = require('./routes/giftRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const port = 3060;

// Middleware
app.use(cors());
app.use(express.json());
app.use(pinoHttp({ logger }));

// Connect to MongoDB
connectToDatabase()
    .then(() => {
        logger.info('Connected to DB');
    })
    .catch((e) => {
        logger.error(e, 'Failed to connect to DB');
    });

// API routes
app.use('/api/gifts', giftRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/search', searchRoutes);

// Main route
app.get('/', (req, res) => {
    res.send('Inside the server');
});

// Global error handler - must come after routes
app.use((err, req, res, next) => {
    logger.error(err, 'Unhandled error');

    res.status(500).send('Internal Server Error');
});

// Start server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
