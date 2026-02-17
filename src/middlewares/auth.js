const { ApiClient } = require('../models');
const logger = require('../utils/logger');

const authenticateApiKey = async (req, res, next) => {
    const apiKey = req.header('x-api-key');

    if (!apiKey) {
        logger.warn('Missing API Key in request');
        return res.status(401).json({
            success: false,
            error: { code: 401, message: 'API Key is missing' }
        });
    }

    try {
        const client = await ApiClient.findOne({ where: { api_key: apiKey } });

        if (!client) {
            logger.warn(`Invalid API Key attempt: ${apiKey}`);
            return res.status(401).json({
                success: false,
                error: { code: 401, message: 'Invalid API Key' }
            });
        }

        // Attach client to request
        req.client = client;
        next();
    } catch (err) {
        logger.error(`Authentication Error: ${err.message}`);
        return res.status(500).json({
            success: false,
            error: { code: 500, message: 'Internal Server Error during authentication' }
        });
    }
};

module.exports = authenticateApiKey;
