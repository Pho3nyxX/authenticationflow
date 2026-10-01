import { useState } from 'react';
import AuthInput from '../components/auth/AuthInput.jsx';
import AuthButton from '../components/auth/AuthButton.jsx';

function LoginPage({ onRegister }) {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((currentData) => ({
            ...currentData,
            [name]: value
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        console.log('Login form submitted:', formData);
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