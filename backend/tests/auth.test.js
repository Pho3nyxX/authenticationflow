import crypto from 'node:crypto';
import request from 'supertest';
import {
    afterAll,
    afterEach,
    describe,
    expect,
    test,
    vi
} from 'vitest';
import app from '../src/app.js';
import pool from '../src/db/pool.js';

vi.mock('../src/services/emailService.js', () => ({
    sendEmail: vi.fn().mockResolvedValue(undefined)
}));

const testUser = {
    firstName: 'Test',
    lastName: 'User',
    email: 'test@example.com',
    password: 'TestPassword123!'
};

const createUser = async () => {
    const response = await request(app)
        .post('/api/auth/register')
        .send(testUser);

    return response;
};

const createResetToken = async (userId) => {
    const resetToken = crypto.randomBytes(32).toString('hex');

    const tokenHash = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    await pool.query(
        `
            INSERT INTO password_reset_tokens (
                user_id,
                token_hash,
                expires_at
            )
            VALUES ($1, $2, NOW() + INTERVAL '15 minutes')
        `,
        [userId, tokenHash]
    );
    return resetToken;
};

afterEach(async () => {
    await pool.query('DELETE FROM password_reset_tokens');
    await pool.query('DELETE FROM users');
});

afterAll(async () => {
    await pool.end();
});

describe('Authentication', () => {
    describe('Registration', () => {
        test('rejects registration when required fields are missing', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    email: testUser.email
                });

            expect(response.status).toBe(400);

            expect(response.body).toEqual({
                error: 'All fields are required'
            });
        });

        test('rejects registration with an invalid email', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    ...testUser,
                    email: 'not-an-email'
                });

            expect(response.status).toBe(400);

            expect(response.body.error).toBe(
                'Please provide a valid email address'
            );
        });

        test('rejects registration with a password shorter than 8 characters', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    ...testUser,
                    password: 'short'
                });

            expect(response.status).toBe(400);

            expect(response.body.error).toBe(
                'Password must be at least 8 characters long'
            );
        });

        test('rejects registration with unexpected fields', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    ...testUser,
                    role: 'admin'
                });

            expect(response.status).toBe(400);

            expect(response.body.error).toBe(
                'Invalid request body'
            );
        });

        test('registers a new user successfully', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send(testUser);

            expect(response.status).toBe(201);

            expect(response.body.user).toEqual(
                expect.objectContaining({
                    first_name: testUser.firstName,
                    last_name: testUser.lastName,
                    email: testUser.email
                })
            );

            expect(response.body.user).toHaveProperty('id');
            expect(response.body.user).toHaveProperty('created_at');
            expect(response.body.user).not.toHaveProperty('password');
            expect(response.body.user).not.toHaveProperty('password_hash');

            const result = await pool.query(
                `
                    SELECT first_name, last_name, email, password_hash
                    FROM users
                    WHERE email = $1
                `,
                [testUser.email]
            );

            expect(result.rows).toHaveLength(1);

            expect(result.rows[0]).toEqual(
                expect.objectContaining({
                    first_name: testUser.firstName,
                    last_name: testUser.lastName,
                    email: testUser.email
                })
            );

            expect(result.rows[0].password_hash).not.toBe(
                testUser.password
            );
        });

        test('normalizes the email address during registration', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    ...testUser,
                    email: 'TEST@EXAMPLE.COM'
                });

            expect(response.status).toBe(201);

            const result = await pool.query(
                `
                    SELECT email
                    FROM users
                    WHERE email = $1
                `,
                [testUser.email]
            );

            expect(result.rows).toHaveLength(1);
            expect(result.rows[0].email).toBe(testUser.email);
        });

        test('rejects registration when the email is already registered', async () => {
            await createUser();

            const response = await request(app)
                .post('/api/auth/register')
                .send(testUser);

            expect(response.status).toBe(409);

            expect(response.body).toEqual({
                error: 'Email is already registered'
            });
        });
    });

    describe('Login', () => {
        test('logs in a registered user successfully', async () => {
            await createUser();

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: testUser.password
                });

            expect(response.status).toBe(200);

            expect(response.body.message).toBe(
                'Login successful'
            );

            expect(response.body.token).toEqual(
                expect.any(String)
            );

            expect(response.body.user).toEqual(
                expect.objectContaining({
                    firstName: testUser.firstName,
                    lastName: testUser.lastName,
                    email: testUser.email
                })
            );
        });

        test('allows login with a differently cased email address', async () => {
            await createUser();

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'TEST@EXAMPLE.COM',
                    password: testUser.password
                });

            expect(response.status).toBe(200);

            expect(response.body.token).toEqual(
                expect.any(String)
            );
        });

        test('rejects login with an incorrect password', async () => {
            await createUser();

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: 'WrongPassword123!'
                });

            expect(response.status).toBe(401);

            expect(response.body).toEqual({
                error: 'Invalid email or password'
            });
        });

        test('rejects login for a non-existent user', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'doesnotexist@example.com',
                    password: testUser.password
                });

            expect(response.status).toBe(401);

            expect(response.body).toEqual({
                error: 'Invalid email or password'
            });
        });
    });

    describe('Protected authentication', () => {
        test('allows access to a protected route with a valid token', async () => {
            await createUser();

            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: testUser.password
                });

            const token = loginResponse.body.token;

            const response = await request(app)
                .get('/api/users/profile')
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
        });

        test('rejects access to a protected route without a token', async () => {
            const response = await request(app)
                .get('/api/users/profile');

            expect(response.status).toBe(401);
        });

        test('rejects access to a protected route with an invalid token', async () => {
            const response = await request(app)
                .get('/api/users/profile')
                .set('Authorization', 'Bearer invalid-token');

            expect(response.status).toBe(401);
        });
    });

    describe('Forgot password', () => {
        test('returns a generic success response for a registered email', async () => {
            await createUser();

            const response = await request(app)
                .post('/api/auth/forgot-password')
                .send({
                    email: testUser.email
                });

            expect(response.status).toBe(200);

            expect(response.body).toEqual({
                message: 'A password reset link has been sent.'
            });
        });

        test('returns the same response for an unregistered email', async () => {
            const response = await request(app)
                .post('/api/auth/forgot-password')
                .send({
                    email: 'doesnotexist@example.com'
                });

            expect(response.status).toBe(200);

            expect(response.body).toEqual({
                message: 'A password reset link has been sent.'
            });
        });

        test('rejects forgot-password requests with an invalid email', async () => {
            const response = await request(app)
                .post('/api/auth/forgot-password')
                .send({
                    email: 'not-an-email'
                });

            expect(response.status).toBe(400);

            expect(response.body.error).toBe(
                'Please provide a valid email address'
            );
        });
    });

    describe('Reset token verification', () => {
        test('verifies a valid reset token', async () => {
            const registrationResponse = await createUser();
            const userId = registrationResponse.body.user.id;
            const resetToken = await createResetToken(userId);

            const response = await request(app)
                .post('/api/auth/verify-reset-token')
                .send({
                    token: resetToken
                });

            expect(response.status).toBe(200);
        });

        test('rejects an invalid reset token', async () => {
            const response = await request(app)
                .post('/api/auth/verify-reset-token')
                .send({
                    token: 'invalid-reset-token'
                });

            expect(response.status).toBe(400);

            expect(response.body).toEqual({
                error: 'Invalid or expired reset token'
            });
        });
    });

    describe('Reset password', () => {
        test('resets the password successfully with a valid token', async () => {
            const registrationResponse = await createUser();
            const userId = registrationResponse.body.user.id;
            const resetToken = await createResetToken(userId);

            const response = await request(app)
                .post('/api/auth/reset-password')
                .send({
                    token: resetToken,
                    password: 'NewPassword123!',
                    confirmPassword: 'NewPassword123!'
                });

            expect(response.status).toBe(200);

            expect(response.body).toEqual({
                message: 'Password reset successful'
            });

            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: 'NewPassword123!'
                });

            expect(loginResponse.status).toBe(200);

            expect(loginResponse.body.token).toEqual(
                expect.any(String)
            );
        });

        test('rejects a reset when passwords do not match', async () => {
            const registrationResponse = await createUser();
            const userId = registrationResponse.body.user.id;
            const resetToken = await createResetToken(userId);

            const response = await request(app)
                .post('/api/auth/reset-password')
                .send({
                    token: resetToken,
                    password: 'NewPassword123!',
                    confirmPassword: 'DifferentPassword123!'
                });

            expect(response.status).toBe(400);

            expect(response.body.error).toBe(
                'Passwords do not match'
            );
        });

        test('rejects an invalid reset token', async () => {
            const response = await request(app)
                .post('/api/auth/reset-password')
                .send({
                    token: 'invalid-reset-token',
                    password: 'NewPassword123!',
                    confirmPassword: 'NewPassword123!'
                });

            expect(response.status).toBe(400);

            expect(response.body).toEqual({
                error: 'Invalid or expired reset token'
            });
        });

        test('prevents a reset token from being reused', async () => {
            const registrationResponse = await createUser();
            const userId = registrationResponse.body.user.id;
            const resetToken = await createResetToken(userId);

            const firstResponse = await request(app)
                .post('/api/auth/reset-password')
                .send({
                    token: resetToken,
                    password: 'NewPassword123!',
                    confirmPassword: 'NewPassword123!'
                });

            expect(firstResponse.status).toBe(200);

            const secondResponse = await request(app)
                .post('/api/auth/reset-password')
                .send({
                    token: resetToken,
                    password: 'AnotherPassword123!',
                    confirmPassword: 'AnotherPassword123!'
                });

            expect(secondResponse.status).toBe(400);

            expect(secondResponse.body).toEqual({
                error: 'Invalid or expired reset token'
            });
        });
    });
});