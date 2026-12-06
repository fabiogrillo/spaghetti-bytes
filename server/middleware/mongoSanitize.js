// server/middleware/mongoSanitize.js
//
// Strips MongoDB operator keys (`$gt`, `$where`, ...) and dotted keys from
// user input, so a request can never smuggle a query operator into a filter.
//
// Replaces express-mongo-sanitize, which is unmaintained and incompatible with
// Express 5: it reassigns `req.query`, which Express 5 exposes as a read-only
// getter, so every request failed with a TypeError.

const querystring = require('node:querystring');

const isForbiddenKey = (key) => key.startsWith('$') || key.includes('.');

/**
 * Remove forbidden keys from `value` in place, recursing into objects and arrays.
 * Returns true if anything was removed.
 */
const sanitize = (value) => {
    let removed = false;

    if (Array.isArray(value)) {
        for (const item of value) {
            if (sanitize(item)) removed = true;
        }
    } else if (value !== null && typeof value === 'object') {
        for (const key of Object.keys(value)) {
            if (isForbiddenKey(key)) {
                delete value[key];
                removed = true;
            } else if (sanitize(value[key])) {
                removed = true;
            }
        }
    }

    return removed;
};

/**
 * Query string parser for `app.set('query parser', ...)`.
 *
 * Express 5 re-parses `req.query` on every access, so the query string can only
 * be sanitized at parse time. Parses exactly like Express 5's default 'simple'
 * parser (node:querystring), then drops forbidden keys.
 */
const parseQuery = (str) => {
    const parsed = querystring.parse(str);
    sanitize(parsed);
    return parsed;
};

/**
 * Middleware that sanitizes `req.body` in place. Must run after the body parsers.
 * Route params need no handling: they are always plain strings.
 */
const mongoSanitize = ({ onSanitize } = {}) => (req, res, next) => {
    if (sanitize(req.body) && onSanitize) {
        onSanitize(req);
    }
    next();
};

module.exports = { sanitize, parseQuery, mongoSanitize };
