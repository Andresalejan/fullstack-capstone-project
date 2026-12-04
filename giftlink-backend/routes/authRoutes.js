
const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const pino = require('pino');
const { body, validationResult } = require('express-validator');

const connectToDatabase = require('../models/db');

dotenv.config();

const router = express.Router();
const logger = pino();
const jwtSecret = process.env.JWT_SECRET;


// ==========================================
// 1. REGISTER
// POST /api/auth/register
// ==========================================

router.post('/register', async (req, res) => {
    try {
        const { firstName, lastName, password } = req.body;

        const email = typeof req.body.email === 'string'
            ? req.body.email.trim().toLowerCase()
            : '';

        // Validate required fields
        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({
                error: 'All fields are required'
            });
        }

        // Connect to MongoDB
        const db = await connectToDatabase();
        const collection = db.collection('users');

        // Check existing email
        const existingUser = await collection.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                error: 'User already exists'
            });
        }

        // Hash password
        const salt = await bcryptjs.genSalt(10);
        const hash = await bcryptjs.hash(password, salt);

        // Save user
        const result = await collection.insertOne({
            firstName,
            lastName,
            email,
            password: hash
        });

        // Generate JWT
        const authtoken = jwt.sign(
            { user_id: result.insertedId.toString() },
            jwtSecret,
            { expiresIn: '1h' }
        );

        logger.info('User registered successfully');

        return res.status(200).json({
            authtoken,
            email
        });

    } catch (e) {
        logger.error(e, 'Registration error');

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
});


// ==========================================
// 2. LOGIN
// POST /api/auth/login
// ==========================================

router.post('/login', async (req, res) => {
    try {
        const email = typeof req.body.email === 'string'
            ? req.body.email.trim().toLowerCase()
            : '';

        const password = req.body.password;

        // Validate credentials
        if (!email || typeof password !== 'string' || !password) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        // Connect to MongoDB
        const db = await connectToDatabase();
        const collection = db.collection('users');

        // Find user
        const user = await collection.findOne({ email });

        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        // Compare password with stored hash
        const isPasswordValid = await bcryptjs.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // User information
        const userName = user.firstName;
        const userEmail = user.email;

        // Generate JWT
        const authtoken = jwt.sign(
            { user_id: user._id.toString() },
            jwtSecret,
            { expiresIn: '1h' }
        );

        logger.info('User logged in successfully');

        return res.status(200).json({
            authtoken,
            userName,
            userEmail
        });

    } catch (e) {
        logger.error(e, 'Login error');

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
});


// ==========================================
// 3. UPDATE PROFILE
// PUT /api/auth/update
// ==========================================

router.put(
    '/update',

    // Validate name coming from Profile.js
    [
        body('name')
            .isString()
            .trim()
            .notEmpty()
            .withMessage('Name is required')
    ],

    async (req, res) => {

        // Validate request
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                errors: errors.array()
            });
        }

        try {
            // Read email from HTTP header
            const email = req.get('email')
                ?.trim()
                .toLowerCase();

            if (!email) {
                return res.status(400).json({
                    error: 'Email header is required'
                });
            }

            // Connect to MongoDB
            const db = await connectToDatabase();
            const collection = db.collection('users');

            // Find user
            const existingUser = await collection.findOne({
                email
            });

            if (!existingUser) {
                return res.status(404).json({
                    error: 'User not found'
                });
            }

            // Update the name
            const newName = req.body.name.trim();
            const updatedAt = new Date();

            await collection.updateOne(
                { _id: existingUser._id },
                {
                    $set: {
                        firstName: newName,
                        updatedAt
                    }
                }
            );

            // Generate JWT after update
            const authtoken = jwt.sign(
                { user_id: existingUser._id.toString() },
                jwtSecret,
                { expiresIn: '1h' }
            );

            logger.info('User profile updated successfully');

            return res.status(200).json({
                authtoken
            });

        } catch (e) {
            logger.error(e, 'Profile update error');

            return res.status(500).json({
                error: 'Internal server error'
            });
        }
    }
);

module.exports = router;
