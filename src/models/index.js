const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ApiClient = sequelize.define('ApiClient', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    api_key: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    rate_limit: {
        type: DataTypes.INTEGER,
        defaultValue: 100 // Requests per minute
    }
}, {
    tableName: 'api_clients',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

const Payment = sequelize.define('Payment', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    currency: {
        type: DataTypes.STRING(3),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'),
        defaultValue: 'PENDING'
    },
    transaction_reference: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    }
}, {
    tableName: 'payments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

const Refund = sequelize.define('Refund', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('SUCCESS', 'FAILED'),
        defaultValue: 'SUCCESS'
    }
}, {
    tableName: 'refunds',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

const Webhook = sequelize.define('Webhook', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    url: {
        type: DataTypes.STRING,
        allowNull: false
    },
    secret: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'webhooks',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

const WebhookEvent = sequelize.define('WebhookEvent', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    event_type: {
        type: DataTypes.STRING,
        allowNull: false
    },
    payload: {
        type: DataTypes.JSONB,
        allowNull: false
    },
    delivery_status: {
        type: DataTypes.ENUM('PENDING', 'SUCCESS', 'FAILED'),
        defaultValue: 'PENDING'
    },
    retry_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
}, {
    tableName: 'webhook_events',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

// Relationships
ApiClient.hasMany(Payment, { foreignKey: 'client_id' });
Payment.belongsTo(ApiClient, { foreignKey: 'client_id' });

Payment.hasMany(Refund, { foreignKey: 'payment_id' });
Refund.belongsTo(Payment, { foreignKey: 'payment_id' });

ApiClient.hasMany(Webhook, { foreignKey: 'client_id' });
Webhook.belongsTo(ApiClient, { foreignKey: 'client_id' });

Webhook.hasMany(WebhookEvent, { foreignKey: 'webhook_id' });
WebhookEvent.belongsTo(Webhook, { foreignKey: 'webhook_id' });

module.exports = {
    sequelize,
    ApiClient,
    Payment,
    Refund,
    Webhook,
    WebhookEvent
};
