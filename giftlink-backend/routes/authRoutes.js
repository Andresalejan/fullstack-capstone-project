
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


/**
 * LOGIN ENDPOINT
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
    try {
        // Validate input
        const email = typeof req.body?.email === 'string'
            ? req.body.email.trim().toLowerCase()
            : '';

        const password = req.body?.password;

        if (!email || typeof password !== 'string' || !password) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        // Task 1: Connect to MongoDB
        const db = await connectToDatabase();

        // Task 2: Access users collection
        const collection = db.collection('users');

        // Task 3: Find user by email
        const user = await collection.findOne({ email });

        // Task 7: Handle user not found
        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        // Task 4: Compare passwords
        const isPasswordValid = await bcryptjs.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Task 5: Fetch user details
        const userName = user.firstName;
        const userEmail = user.email;

        // Task 6: Generate JWT
        const authtoken = jwt.sign(
            {
                user_id: user._id.toString()
            },
            jwtSecret,
            {
                expiresIn: '1h'
            }
        );

        logger.info('User logged in successfully');

        // Return login response
        return res.json({
            authtoken,
            userName,
            userEmail
        });

    } catch (e) {
        logger.error(e, 'Login error');

        return res.status(500).send(
            'Internal server error'
        );
    }
});


module.exports = router;
