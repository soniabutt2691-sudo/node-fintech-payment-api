const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');
const authenticateApiKey = require('../middlewares/auth');
const rateLimiter = require('../middlewares/rateLimiter');

router.use(authenticateApiKey);
router.use(rateLimiter);

router.post('/register', webhookController.registerWebhook);

module.exports = router;
