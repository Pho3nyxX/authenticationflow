import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
    verifyResetToken,
    resetPassword
} from '../services/authApi.js';

function ResetPasswordPage() {
    const [token, setToken] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isVerifying, setIsVerifying] = useState(true);
    const [isTokenValid, setIsTokenValid] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isPasswordReset, setIsPasswordReset] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const resetToken = params.get('token');

        if (!resetToken) {
            setError('Invalid or missing reset token.');
            setIsVerifying(false);
            return;
        }

        setToken(resetToken);

        const verifyToken = async () => {
            try {
                await verifyResetToken(resetToken);

                setIsTokenValid(true);
            } catch (error) {
                setError(error.message);
            } finally {
                setIsVerifying(false);
            }
        };

        verifyToken();
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setSuccess('');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        try {
            const data = await resetPassword(token, password, confirmPassword);

            setSuccess(data.message);
            setIsPasswordReset(true);
        } catch (error) {
            setError(error.message);
        }
    };

    if (isVerifying) {
        return (
            <div className="auth-page">
                <div className="auth-card">
                    <p>Verifying reset link...</p>
                </div>
            </div>
        );
    }

    if (!isTokenValid) {
        return (
            <div className="auth-page">
                <div className="auth-card">
                    <div className="auth-heading">
                        <h1>Reset link invalid</h1>

                        <p className="auth-subtitle">
                            {error}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (isPasswordReset) {
        return (
            <div className="auth-page">
                {success && (
                    <div className="auth-toast auth-toast-success">
                        {success}
                    </div>
                )}

                <div className="auth-card">
                    <div className="auth-heading">
                        <h1>Password reset successful</h1>

                        <p className="auth-subtitle">
                            Your password has been changed successfully.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            navigate('/login');
                        }}
                    >
                        Back to login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-page">

            <div className="auth-card">
                <div className="auth-heading">
                    <h1>Reset your password</h1>

                    <p className="auth-subtitle">
                        Choose a new password for your account.
                    </p>
                </div>

                {success && (
                    <div className="auth-toast auth-toast-success">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="password">
                            New password
                        </label>

                        <input
                            id="password"
                            name="password"
                            type="password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            placeholder="Enter your new password"
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="confirmPassword">
                            Confirm password
                        </label>

                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(event) => {
                                setConfirmPassword(event.target.value);
                                setError('');
                            }}
                            placeholder="Confirm your new password"
                        />

                        {error === 'Passwords do not match.' && (
                            <p className="auth-field-error">
                                {error}
                            </p>
                        )}
                    </div>

                    <button type="submit">
                        Reset password
                    </button>
                </form>
            </div>
        </div>
    );
}

export default ResetPasswordPage;