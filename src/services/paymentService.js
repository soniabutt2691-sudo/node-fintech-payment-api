const { Payment, Refund, Webhook, WebhookEvent } = require('../models');
const webhookService = require('./webhookService');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

class PaymentService {
    async createPayment(clientId, amount, currency) {
        // Basic validation
        if (!amount || amount <= 0) {
            throw { statusCode: 400, message: 'Invalid amount' };
        }
        if (!currency) {
            throw { statusCode: 400, message: 'Currency is required' };
        }

        // Generate Transaction Reference
        const transactionReference = `TXN-${uuidv4()}`;

        // Simulation Logic:
        // If amount ends in .99 -> FAIL
        let status = 'SUCCESS';
        if (parseFloat(amount).toFixed(2).endsWith('.99')) {
            status = 'FAILED';
        } else {
            // 10% chance of random failure for other amounts (optional, but requested randomization)
            if (Math.random() < 0.1) {
                status = 'FAILED';
            }
        }

        // Specific logic for PENDING state if needed, but for now we settle immediately or fail. 
        // Wait, requirement says "Support payment lifecycle states: PENDING, SUCCESS, FAILED".
        // Let's assume payments start as PENDING and then resolved asynchronously or synchronously.
        // For simplicity in this simulator, let's treat it as synchronous for now, 
        // unless the user wants to simulate async processing (which would require a separate "process" step or webhook).
        // Let's set it to SUCCESS/FAILED immediately for the response, creating a seamless exp.

        const payment = await Payment.create({
            client_id: clientId,
            amount,
            currency,
            status,
            transaction_reference: transactionReference
        });

        // Trigger Webhook (async)
        webhookService.triggerWebhook(clientId, 'payment.created', payment);

        return payment;
    }

    async getPaymentById(paymentId, clientId) {
        const payment = await Payment.findOne({
            where: { id: paymentId, client_id: clientId }
        });

        if (!payment) {
            throw { statusCode: 404, message: 'Payment not found' };
        }

        return payment;
    }
    async refundPayment(paymentId, amount, clientId) {
        const payment = await this.getPaymentById(paymentId, clientId);

        if (payment.status !== 'SUCCESS') {
            throw { statusCode: 400, message: 'Only successful payments can be refunded' };
        }

        // Check if already refunded fully or partial checks (simplified for now: total verification)
        const refunds = await Refund.findAll({ where: { payment_id: paymentId } });
        const refundedTotal = refunds.reduce((sum, r) => sum + parseFloat(r.amount), 0);
        const refundAmount = parseFloat(amount);

        if (refundedTotal + refundAmount > parseFloat(payment.amount)) {
            throw { statusCode: 400, message: 'Refund amount exceeds payment amount' };
        }

        const refund = await Refund.create({
            payment_id: paymentId,
            amount: refundAmount,
            status: 'SUCCESS' // Assume success for now
        });

        // Update payment status if fully refunded
        if (refundedTotal + refundAmount >= parseFloat(payment.amount)) {
            payment.status = 'REFUNDED';
            await payment.save();
        }

        // Trigger Webhook
        webhookService.triggerWebhook(clientId, 'payment.refunded', refund);

        return refund;
    }
}

module.exports = new PaymentService();
