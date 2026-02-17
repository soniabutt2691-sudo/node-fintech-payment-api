const { Webhook, WebhookEvent } = require('../models');
const axios = require('axios');
const crypto = require('crypto');
const logger = require('../utils/logger');

class WebhookService {
    async registerWebhook(clientId, url, secret) {
        if (!url) throw { statusCode: 400, message: 'URL is required' };
        if (!secret) throw { statusCode: 400, message: 'Secret is required' };

        const webhook = await Webhook.create({
            client_id: clientId,
            url,
            secret
        });

        return webhook;
    }

    async triggerWebhook(clientId, eventType, payload) {
        try {
            const webhooks = await Webhook.findAll({ where: { client_id: clientId } });

            if (!webhooks.length) return;

            for (const webhook of webhooks) {
                this.sendWebhookEvent(webhook, eventType, payload);
            }
        } catch (error) {
            logger.error(`Error triggering webhooks for client ${clientId}: ${error.message}`);
        }
    }

    async sendWebhookEvent(webhook, eventType, payload) {
        // Create Event Log
        const event = await WebhookEvent.create({
            webhook_id: webhook.id,
            event_type: eventType,
            payload,
            delivery_status: 'PENDING'
        });

        const maxRetries = parseInt(process.env.WEBHOOK_RETRY_MAX || '3');
        let attempt = 0;
        let success = false;

        // Async execution (don't await in the main flow if calling from controller, 
        // but here we might want to just fire and forget or use a queue. 
        // For simulator, we'll just execute it.)

        // We will run this in background
        (async () => {
            while (attempt < maxRetries && !success) {
                attempt++;
                try {
                    // Sign payload
                    const signature = crypto
                        .createHmac('sha256', webhook.secret)
                        .update(JSON.stringify(payload))
                        .digest('hex');

                    await axios.post(webhook.url, {
                        event: eventType,
                        data: payload
                    }, {
                        headers: {
                            'x-fintech-signature': signature,
                            'Content-Type': 'application/json'
                        },
                        timeout: 5000
                    });

                    success = true;
                    event.delivery_status = 'SUCCESS';
                    await event.save();
                    logger.info(`Webhook ${event.id} delivered to ${webhook.url}`);
                } catch (error) {
                    logger.warn(`Webhook attempt ${attempt} failed for ${webhook.url}: ${error.message}`);
                    event.retry_count = attempt;
                    await event.save();

                    if (attempt < maxRetries) {
                        // Exponential backoff: 1s, 2s, 4s
                        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, attempt - 1)));
                    } else {
                        event.delivery_status = 'FAILED';
                        await event.save();
                        logger.error(`Webhook ${event.id} failed after ${maxRetries} attempts.`);
                    }
                }
            }
        })();
    }
}

module.exports = new WebhookService();
