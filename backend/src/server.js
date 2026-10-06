import cors from 'cors';
import express from 'express';
import pool from './db/pool.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
    if (
        ['POST', 'PUT', 'PATCH'].includes(req.method) &&
        !req.is('application/json')
    ) {
        return res.status(415).json({
            error: 'Content-Type must be application/json'
        });
    }

    next();
});

const PORT = process.env.PORT || 5000;

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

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

app.use((error, req, res, next) => {
    console.error(error);

    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return res.status(400).json({
            error: 'Invalid JSON'
        });
    }

    res.status(500).json({
        error: 'Internal server error'
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});