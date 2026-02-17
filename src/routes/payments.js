const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authenticateApiKey = require('../middlewares/auth');
const rateLimiter = require('../middlewares/rateLimiter');

// Apply authentication to all payment routes
router.use(authenticateApiKey);
router.use(rateLimiter);

router.post('/', paymentController.createPayment);
router.get('/:id', paymentController.getPayment);
router.post('/:id/refund', paymentController.refundPayment);

module.exports = router;
