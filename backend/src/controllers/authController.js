import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db/pool.js';

export const registerUser = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;

        const existingUser = await pool.query(
            `
                SELECT id
                FROM users
                WHERE email = $1
            `,
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                error: 'Email is already registered'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `
                INSERT INTO users (
                    first_name,
                    last_name,
                    email,
                    password_hash
                )
                VALUES ($1, $2, $3, $4)
                RETURNING id, first_name, last_name, email, created_at
            `,
            [firstName, lastName, email, passwordHash]
        );

        res.status(201).json({
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Registration error:', error);

        res.status(500).json({
            error: 'Registration failed'
        });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const result = await pool.query(
            `
                SELECT id, first_name, last_name, email, password_hash
                FROM users
                WHERE email = $1
            `,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        const user = result.rows[0];

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            {
                userId: user.id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1h'
            }
        );

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            error: 'Login failed'
        });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const result = await pool.query(
            `
                SELECT id
                FROM users
                WHERE email = $1
            `,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(200).json({
                message: 'If an account exists for that email, a password reset link has been sent.'
            });
        }

        const user = result.rows[0];

        console.log('Password reset requested for user:', user.id);

        res.status(200).json({
            message: 'If an account exists for that email, a password reset link has been sent.'
        });
    } catch (error) {
        console.error('Forgot password error:', error);

        res.status(500).json({
            error: 'Unable to process password reset request'
        });
    }
};