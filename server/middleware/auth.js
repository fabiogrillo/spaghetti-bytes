// server/middleware/auth.js
//
// Authentication is session-based only (Passport + express-session, sessions
// stored in MongoDB). passport.deserializeUser in server.js loads req.user
// without the password hash.

/**
 * Require a logged-in, active user.
 */
const requireAuth = (req, res, next) => {
    if (!req.isAuthenticated || !req.isAuthenticated() || !req.user) {
        return res.status(401).json({
            success: false,
            error: 'Authentication required. Please login to access this resource.'
        });
    }

    if (req.user.status === 'banned' || req.user.status === 'suspended') {
        return res.status(403).json({
            success: false,
            error: 'Account suspended or banned. Contact support.'
        });
    }

    req.userId = req.user._id;
    next();
};

/**
 * Require admin privileges. Must be used AFTER requireAuth.
 */
const requireAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            error: 'Authentication required'
        });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
        return res.status(403).json({
            success: false,
            error: 'Admin privileges required for this action'
        });
    }

    next();
};

module.exports = {
    requireAuth,
    requireAdmin
};
