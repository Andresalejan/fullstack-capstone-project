
const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const pino = require('pino');

const connectToDatabase = require('../models/db');

const router = express.Router();

// Step 1: Create Pino logger
const logger = pino();

dotenv.config();

// Step 1: JWT secret
const jwtSecret = process.env.JWT_SECRET;

// Step 2: Register endpoint
router.post('/register', async (req, res) => {
    try {
        // Task 1: Connect to MongoDB
        const db = await connectToDatabase();

        // Task 2: Access users collection
        const collection = db.collection('users');

        const { firstName, lastName, password } = req.body;
        const email = req.body.email?.trim().toLowerCase();

        // Basic input validation
        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({
                error: 'All fields are required'
            });
        }

        // Task 3: Check for existing email
        const existingUser = await collection.findOne({
            email: email
        });

        if (existingUser) {
            return res.status(409).json({
                error: 'User already exists'
            });
        }

        // Hash password using bcrypt
        const salt = await bcryptjs.genSalt(10);

        const hash = await bcryptjs.hash(
            password,
            salt
        );

        // Task 4: Save user details
        const result = await collection.insertOne({
            firstName: firstName,
            lastName: lastName,
            email: email,
            password: hash
        });

        // Task 5: Create JWT
        const authtoken = jwt.sign(
            {
                user_id: result.insertedId.toString()
            },
            jwtSecret,
            {
                expiresIn: '1h'
            }
        );

        logger.info('User registered successfully');

        // Return authentication token and email
        res.json({
            authtoken,
            email
        });

    } catch (e) {
        logger.error(e, 'Registration error');

        return res.status(500).send(
            'Internal server error'
        );
    }
});

module.exports = router;
