const paymentService = require('../services/paymentService');
const logger = require('../utils/logger');

class PaymentController {
    async createPayment(req, res, next) {
        try {
            const { amount, currency } = req.body;
            const clientId = req.client.id; // From auth middleware

            const payment = await paymentService.createPayment(clientId, amount, currency);

            res.status(201).json({
                success: true,
                data: payment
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

    async getPayment(req, res, next) {
        try {
            const { id } = req.params;
            const clientId = req.client.id;

            const payment = await paymentService.getPaymentById(id, clientId); // Pass clientId for security (ensure user owns payment)

            res.status(200).json({
                success: true,
                data: payment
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
    async refundPayment(req, res, next) {
        try {
            const { id } = req.params;
            const { amount } = req.body;
            const clientId = req.client.id;

            if (!amount || amount <= 0) {
                return res.status(400).json({ success: false, error: { code: 400, message: 'Invalid refund amount' } });
            }

            const refund = await paymentService.refundPayment(id, amount, clientId);

            res.status(200).json({
                success: true,
                data: refund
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

module.exports = new PaymentController();
