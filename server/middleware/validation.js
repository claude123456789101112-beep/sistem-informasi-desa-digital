// server/middleware/validation.js
/**
 * Validation middleware for sanitizing and validating input
 */

// Sanitize input string
function sanitizeString(str) {
    if (typeof str !== 'string') return '';
    return str.trim().replace(/[<>]/g, '');
}

// Validate email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate NIK (16 digits)
function validateNIK(nik) {
    return /^\d{16}$/.test(nik);
}

// Validate phone number (10-15 digits)
function validatePhone(phone) {
    return /^\d{10,15}$/.test(phone);
}

// Validate username
function validateUsername(username) {
    return /^[a-zA-Z0-9_-]{3,20}$/.test(username);
}

// Validate password length
function validatePasswordLength(password) {
    return password && password.length >= 6;
}

module.exports = {
    sanitizeString,
    validateEmail,
    validateNIK,
    validatePhone,
    validateUsername,
    validatePasswordLength
};
