import bcrypt from 'bcrypt';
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