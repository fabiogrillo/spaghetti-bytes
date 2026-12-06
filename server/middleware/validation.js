const { body, param, query, validationResult } = require('express-validator');

/**
 * Handle validation errors
 * Extracts validation errors and sends formatted response
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: 'Validation failed',
            errors: errors.array().map(err => ({
                field: err.param,
                message: err.msg,
                value: err.value
            }))
        });
    }
    next();
};

/**
 * Newsletter validation rules
 */
const newsletterValidation = {
    subscribe: [
        body('email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email address')
            .isLength({ max: 255 })
            .withMessage('Email address too long'),
        body('source')
            .optional()
            .isIn(['website', 'blog', 'social', 'referral', 'other', 'homepage', 'article'])
            .withMessage('Invalid source'),
        body('referrer')
            .optional()
            .isURL()
            .withMessage('Invalid referrer URL'),
        handleValidationErrors
    ],

    unsubscribe: [
        param('token')
            .isString()
            .isLength({ min: 20, max: 100 })
            .withMessage('Invalid unsubscribe token'),
        handleValidationErrors
    ],

    confirmSubscription: [
        param('token')
            .isString()
            .isLength({ min: 20, max: 100 })
            .withMessage('Invalid confirmation token'),
        handleValidationErrors
    ]
};

/**
 * Authentication validation rules
 */
const authValidation = {
    login: [
        body('email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email address'),
        body('password')
            .notEmpty()
            .withMessage('Password is required'),
        handleValidationErrors
    ]
};

/**
 * Query parameter validation
 */
const queryValidation = {
    pagination: [
        query('page')
            .optional()
            .isInt({ min: 1 })
            .withMessage('Page must be a positive integer')
            .toInt(),
        query('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Limit must be between 1 and 100')
            .toInt(),
        query('sort')
            .optional()
            .isIn(['asc', 'desc', 'newest', 'oldest', 'popular'])
            .withMessage('Invalid sort option'),
        handleValidationErrors
    ]
};

module.exports = {
    newsletterValidation,
    authValidation,
    queryValidation
};