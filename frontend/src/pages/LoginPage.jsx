import { useState } from 'react';
import AuthInput from '../components/auth/AuthInput.jsx';
import AuthButton from '../components/auth/AuthButton.jsx';
import { loginUser } from '../services/authApi.js';

function LoginPage({ onRegister, onLogin }) {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((currentData) => ({
            ...currentData,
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

    return (
        <main className="auth-page">
            <div className="auth-card">
                <div className="auth-heading">
                    <h1>Welcome Back</h1>

                    <p className="auth-subtitle">
                        Log in to your account
                    </p>
                </div>

                {error && (
                    <div className="auth-toast auth-toast-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="auth-toast auth-toast-success">
                        {success}
                    </div>
                )}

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

                    <AuthButton>
                        Login
                    </AuthButton>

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
                </form>
            </div>
        </main>
    );
}

export default LoginPage;