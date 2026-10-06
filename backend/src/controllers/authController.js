import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import pool from '../db/pool.js';
import { sendEmail } from '../services/emailService.js';
import {
    getPasswordValidationError,
    hasOnlyAllowedFields,
    hasRequiredFields,
    isValidEmail,
    isValidName,
    normalizeEmail
} from '../utils/validation.js';


export const registerUser = async (req, res) => {
    try {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                error: 'Invalid request body'
            });
        }

        if (!hasOnlyAllowedFields(req.body, [
            'firstName',
            'lastName',
            'email',
            'password'
        ])) {
            return res.status(400).json({
                error: 'Invalid request body'
            });
        }

        if (!hasRequiredFields(req.body, [
            'firstName',
            'lastName',
            'email',
            'password'
        ])) {
            return res.status(400).json({
                error: 'All fields are required'
            });
        }

        const { firstName, lastName, email, password } = req.body;

        if (!isValidName(firstName) || !isValidName(lastName)) {
            return res.status(400).json({
                error: 'First name and last name are required'
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                error: 'Please provide a valid email address'
            });
        }

        const normalizedEmail = normalizeEmail(email);

        const passwordError = getPasswordValidationError(password);

        if (passwordError) {
            return res.status(400).json({
                error: passwordError
            });
        }

        const existingUser = await pool.query(
            `
                SELECT id
                FROM users
                WHERE email = $1
            `,
            [normalizedEmail]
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
            [firstName, lastName, normalizedEmail, passwordHash]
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
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                error: 'Invalid request body'
            });
        }

        if (!hasOnlyAllowedFields(req.body, [
            'email',
            'password'
        ])) {
            return res.status(400).json({
                error: 'Invalid request body'
            });
        }

        if (!hasRequiredFields(req.body, [
            'email',
            'password'
        ])) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        const { email, password } = req.body;

        if (!isValidEmail(email)) {
            return res.status(400).json({
                error: 'Please provide a valid email address'
            });
        }

        const normalizedEmail = normalizeEmail(email);

        const passwordError = getPasswordValidationError(password);

        if (passwordError) {
            return res.status(400).json({
                error: passwordError
            });
        }

        const result = await pool.query(
            `
                SELECT id, first_name, last_name, email, password_hash
                FROM users
                WHERE email = $1
            `,
            [normalizedEmail]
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
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                error: 'Invalid request body'
            });
        }

        if (!hasOnlyAllowedFields(req.body, ['email'])) {
            return res.status(400).json({
                error: 'Invalid request body'
            });
        }

        if (!hasRequiredFields(req.body, ['email'])) {
            return res.status(400).json({
                error: 'Email is required'
            });
        }

        const { email } = req.body;

        if (!isValidEmail(email)) {
            return res.status(400).json({
                error: 'Please provide a valid email address'
            });
        }

        const normalizedEmail = normalizeEmail(email);

        const result = await pool.query(
            `
                SELECT id, email
                FROM users
                WHERE email = $1
            `,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(200).json({
                message: 'A password reset link has been sent.'
            });
        }

        const user = result.rows[0];
        const resetToken = crypto.randomBytes(32).toString('hex');

        const tokenHash = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

        await pool.query(
            `
            INSERT INTO password_reset_tokens (
                user_id,
                token_hash,
                expires_at
            )
            VALUES ($1, $2, $3)
            `,
            [user.id, tokenHash, expiresAt]
        );

        const resetUrl =
            `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        await sendEmail({
            to: user.email,
            subject: 'Reset your AuthenticationFlow password',
            text: `
                We received a request to reset your AuthenticationFlow password.

                Reset your password using this link:

                ${resetUrl}

                This link will expire in 15 minutes.

                If you did not request a password reset, you can safely ignore this email.
            `,
            html: `
                <p>
                    We received a request to reset your
                    AuthenticationFlow password.
                </p>

                <p>
                    <a href="${resetUrl}">
                        Reset your password
                    </a>
                </p>

                <p>
                    This link will expire in 15 minutes.
                </p>

                <p>
                    If you did not request a password reset,
                    you can safely ignore this email.
                </p>
            `
        });

        res.status(200).json({
            message: 'A password reset link has been sent.'
        });

    } catch (error) {
        console.error('Forgot password error:', error);

        res.status(500).json({
            error: 'Unable to process password reset request'
        });
    }
};

export const verifyResetToken = async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                error: 'Reset token is required'
            });
        }

        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const result = await pool.query(
            `
                SELECT id, user_id, expires_at
                FROM password_reset_tokens
                WHERE token_hash = $1
            `,
            [tokenHash]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                error: 'Invalid or expired reset token'
            });
        }

        const resetToken = result.rows[0];

        if (new Date(resetToken.expires_at) <= new Date()) {
            return res.status(400).json({
                error: 'Invalid or expired reset token'
            });
        }

        res.status(200).json({
            message: 'Reset token is valid'
        });
    } catch (error) {
        console.error('Verify reset token error:', error);

        res.status(500).json({
            error: 'Unable to verify reset token'
        });
    }
};

export const resetPassword = async (req, res) => {
    try {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                error: 'Invalid request body'
            });
        }

        if (!hasOnlyAllowedFields(req.body, [
            'token',
            'password',
            'confirmPassword'
        ])) {
            return res.status(400).json({
                error: 'Invalid request body'
            });
        }

        if (!hasRequiredFields(req.body, [
            'token',
            'password',
            'confirmPassword'
        ])) {
            return res.status(400).json({
                error: 'Token, password, and confirmation password are required'
            });
        }

        const { token, password, confirmPassword } = req.body;

        if (typeof token !== 'string' || token.length === 0) {
            return res.status(400).json({
                error: 'Reset token is required'
            });
        }

        const passwordError = getPasswordValidationError(password);

        if (passwordError) {
            return res.status(400).json({
                error: passwordError
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                error: 'Passwords do not match'
            });
        }

        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const result = await pool.query(
            `
                SELECT id, user_id, expires_at
                FROM password_reset_tokens
                WHERE token_hash = $1
            `,
            [tokenHash]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                error: 'Invalid or expired reset token'
            });
        }

        const resetToken = result.rows[0];

        if (new Date(resetToken.expires_at) <= new Date()) {
            return res.status(400).json({
                error: 'Invalid or expired reset token'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await pool.query(
            `
                UPDATE users
                SET password_hash = $1,
                    updated_at = NOW()
                WHERE id = $2
            `,
            [passwordHash, resetToken.user_id]
        );

        await pool.query(
            `
                DELETE FROM password_reset_tokens
                WHERE id = $1
            `,
            [resetToken.id]
        );

        res.status(200).json({
            message: 'Password reset successful'
        });
    } catch (error) {
        console.error('Reset password error:', error);

        res.status(500).json({
            error: 'Unable to reset password'
        });
    }
};