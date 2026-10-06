import isEmail from 'validator/lib/isEmail.js';

export const isValidEmail = (email) => {
    return (
        typeof email === 'string' &&
        isEmail(email)
    );
};

export const normalizeEmail = (email) => {
    return email.trim().toLowerCase();
};

export const getPasswordValidationError = (password) => {
    if (typeof password !== 'string') {
        return 'Password is required';
    }

    const passwordLength = Buffer.byteLength(password, 'utf8');

    if (passwordLength < 8) {
        return 'Password must be at least 8 characters long';
    }

    if (passwordLength > 72) {
        return 'Password is too long';
    }

    return null;
};

export const isValidPassword = (password) => {
    return getPasswordValidationError(password) === null;
};

export const isValidName = (name) => {
    return (
        typeof name === 'string' &&
        name.trim().length >= 1 &&
        name.trim().length <= 100
    );
};

export const hasOnlyAllowedFields = (object, allowedFields) => {
    return Object.keys(object).every((key) =>
        allowedFields.includes(key)
    );
};

export const hasRequiredFields = (object, requiredFields) => {
    return requiredFields.every((field) => {
        const value = object[field];

        return (
            value !== undefined &&
            value !== null &&
            value !== ''
        );
    });
};