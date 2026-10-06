const API_URL = 'http://localhost:5000/api';

export const registerUser = async (userData) => {
    const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
    }

    return data;
};

export const loginUser = async (credentials) => {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Login failed');
    }

    return data;
};

export const getProfile = async (token) => {
    const response = await fetch(`${API_URL}/users/profile`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        const error = new Error(
            data.error || 'Failed to retrieve profile'
        );

        error.status = response.status;

        throw error;
    }

    return data;
};

export const forgotPassword = async (email) => {
    const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || 'Unable to process password reset request'
        );
    }

    return data;
};

export const verifyResetToken = async (token) => {
    const response = await fetch(`${API_URL}/auth/verify-reset-token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ token })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || 'Unable to verify reset token'
        );
    }

    return data;
};

export const resetPassword = async (token, password, confirmPassword) => {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            token,
            password,
            confirmPassword
        })
    });

    const data = await response.json();

    if (!response.ok) {
        const error = new Error(data.error || 'Unable to reset password');
        error.status = response.status;
        throw error;
    }

    return data;
};