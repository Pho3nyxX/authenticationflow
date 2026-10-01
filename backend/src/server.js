import express from 'express';
import pool from './db/pool.js';
import authRoutes from './routes/auth.routes.js';

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 5000;

app.use('/api/auth', authRoutes);

app.get('/api/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');

        res.json({
            status: 'ok',
            database: result.rows[0].now
        });
    } catch (error) {
        console.error('Database connection failed:', error);

        res.status(500).json({
            status: 'error',
            message: 'Database connection failed'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});