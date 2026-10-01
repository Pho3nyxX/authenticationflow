import pool from '../db/pool.js';

export const getProfile = async (req, res) => {
    try {
        const result = await pool.query(
            `
                SELECT id, first_name, last_name, email, created_at
                FROM users
                WHERE id = $1
            `,
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        const user = result.rows[0];

        res.status(200).json({
            user: {
                id: user.id,
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email,
                createdAt: user.created_at
            }
        });
    } catch (error) {
        console.error('Get profile error:', error);

        res.status(500).json({
            error: 'Failed to retrieve profile'
        });
    }
};