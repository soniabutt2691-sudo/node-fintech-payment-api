const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    // Log the error
    if (logger && logger.error) {
        logger.error(`${statusCode} - ${message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
    } else {
        console.error(err);
    }

    res.status(statusCode).json({
        success: false,
        error: {
            code: statusCode,
            message: message,
            // specific fields for payment errors if needed
        }
    });
};

module.exports = errorHandler;
