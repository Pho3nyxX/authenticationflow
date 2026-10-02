import { useState } from 'react';
import AuthInput from '../components/auth/AuthInput.jsx';
import AuthButton from '../components/auth/AuthButton.jsx';
import {
    loginUser,
    forgotPassword
} from '../services/authApi.js';

function LoginPage({ onRegister, onLogin }) {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForgotPassword, setShowForgotPassword] = useState(false);
    const [forgotPasswordError, setForgotPasswordError] = useState('');

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setSuccess('');

        try {
            const data = await loginUser(formData);

            console.log('Login successful:', data);

            localStorage.setItem('token', data.token);

            onLogin();

            setSuccess('Login successful!');

            setTimeout(() => {
                setSuccess('');
            }, 3000);
        } catch (error) {
            console.error('Login failed:', error.message);

            setError(error.message);

            setTimeout(() => {
                setError('');
            }, 3000);
        }
    };

    const handleForgotPassword = async (event) => {
        event.preventDefault();

        setError('');
        setSuccess('');

        if (!formData.email.trim()) {
            setError('');
            setForgotPasswordError('Please enter your email address.');

            return;
        }

        try {
            const data = await forgotPassword(formData.email);

            setSuccess(data.message);

            setTimeout(() => {
                setSuccess('');
            }, 5000);
        } catch (error) {
            setError(error.message);

            setTimeout(() => {
                setError('');
            }, 3000);
        }
    };

    const handleShowForgotPassword = () => {
        setError('');
        setSuccess('');
        setShowForgotPassword(true);
    };

    const handleBackToLogin = () => {
        setError('');
        setSuccess('');
        setForgotPasswordError('');
        setShowForgotPassword(false);
    };

    return (
        <div className="auth-page">
            {error && (
                <div className="auth-tooltip auth-tooltip-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="auth-tooltip auth-tooltip-success">
                    {success}
                </div>
            )}

            <div className="auth-card">
                {showForgotPassword ? (
                    <>
                        <div className="auth-heading">
                            <h1>Reset your password</h1>

                            <p className="auth-subtitle">
                                Enter your email address and we'll send you a
                                password reset link.
                            </p>
                        </div>

                        <form onSubmit={handleForgotPassword}>
                            <AuthInput
                                label="Email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                            />

                            {forgotPasswordError && (
                                <p className="auth-field-error">
                                    {forgotPasswordError}
                                </p>
                            )}

                            <AuthButton>
                                Send reset link
                            </AuthButton>
                        </form>

                        <p className="auth-link-text">
                            <button
                                type="button"
                                className="auth-link"
                                onClick={handleBackToLogin}
                            >
                                <span className="back-arrow">←</span> Back to login
                            </button>
                        </p>
                    </>
                ) : (
                    <>
                        <div className="auth-heading">
                            <h1>Welcome Back</h1>

                            <p className="auth-subtitle">
                                Sign in to your account
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <AuthInput
                                label="Email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                            />

                            <AuthInput
                                label="Password"
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                            />

                            <button
                                type="button"
                                className="auth-link auth-forgot-link"
                                onClick={handleShowForgotPassword}
                            >
                                Forgot your password?
                            </button>

                            <AuthButton>
                                Login
                            </AuthButton>
                        </form>

                        <p className="auth-link-text">
                            Don't have an account?{' '}
                            <button
                                type="button"
                                className="auth-link"
                                onClick={onRegister}
                            >
                                Register
                            </button>
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}

export default LoginPage;