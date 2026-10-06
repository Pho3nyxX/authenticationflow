import express from 'express';
import {
    registerUser,
    loginUser,
    forgotPassword,
    verifyResetToken,
    resetPassword
} from '../controllers/authController.js';
import {
    forgotPasswordRateLimiter,
    loginRateLimiter,
    resetPasswordRateLimiter
} from '../middleware/rateLimiters.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginRateLimiter, loginUser);
router.post('/forgot-password', forgotPasswordRateLimiter, forgotPassword);
router.post('/verify-reset-token', verifyResetToken);
router.post('/reset-password', resetPasswordRateLimiter, resetPassword);

export default router;