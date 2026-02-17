const { sequelize, ApiClient } = require('../models');
require('dotenv').config();

const seed = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Verify if client exists
        const existingClient = await ApiClient.findOne({ where: { api_key: 'test-api-key-123' } });

        if (existingClient) {
            console.log('Test client already exists.');
        } else {
            // Create test client
            await ApiClient.create({
                name: 'Test Client',
                api_key: 'test-api-key-123',
                rate_limit: 100
            });
            console.log('Test client created: test-api-key-123');
        }

        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seed();
