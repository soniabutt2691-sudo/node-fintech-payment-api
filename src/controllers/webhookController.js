const webhookService = require('../services/webhookService');

class WebhookController {
    async registerWebhook(req, res, next) {
        try {
            const { url, secret } = req.body;
            const clientId = req.client.id;

            const webhook = await webhookService.registerWebhook(clientId, url, secret);

            res.status(201).json({
                success: true,
                data: webhook
            });
        } catch (error) {
            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    success: false,
                    error: { code: error.statusCode, message: error.message }
                });
            }
            next(error);
        }
    }
}

module.exports = new WebhookController();
