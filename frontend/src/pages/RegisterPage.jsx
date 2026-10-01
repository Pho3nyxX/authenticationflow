import { useState } from 'react';
import AuthInput from '../components/auth/AuthInput.jsx';
import AuthButton from '../components/auth/AuthButton.jsx';
import { registerUser } from '../services/authApi.js';

function RegisterPage({ onLogin }) {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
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
            const data = await registerUser(formData);

            console.log('Registration successful:', data);

            setSuccess('Account created successfully!');

            setTimeout(() => {
                setSuccess('');
            }, 3000);
        } catch (error) {
            console.error('Registration failed:', error.message);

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
                    <h1>Create Account</h1>

                    <p className="auth-subtitle">
                        Create your account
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
                        label="First Name"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="Enter your first name"
                    />

                    <AuthInput
                        label="Last Name"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Enter your last name"
                    />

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
                        placeholder="Create a password"
                    />

                    <AuthButton>
                        Create Account
                    </AuthButton>
                </form>

                <p className="auth-link-text">
                    Already have an account?{' '}
                    <button
                        type="button"
                        className="auth-link"
                        onClick={onLogin}
                    >
                        Log in
                    </button>
                </p>
            </div>
        </main>
    );
}

export default RegisterPage;