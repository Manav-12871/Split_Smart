const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const authMiddleware = require('../middleware/auth');

// Initialize Razorpay with keys from environment variables
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// POST /api/payments/create-order
// Requires { amount: number } in rupees
router.post('/create-order', authMiddleware, async (req, res) => {
    // Check for valid Razorpay keys
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_ID === 'your_key_id') {
        return res.status(500).json({
            success: false,
            error: 'Razorpay is not configured. Please add valid keys to the .env file.'
        });
    }

    try {
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ success: false, error: 'Valid amount is required' });
        }

        // Razorpay takes amount in smallest currency unit (paise)
        const options = {
            amount: Math.round(amount * 100), // convert to paise
            currency: 'INR',
            receipt: `receipt_order_${Date.now()}_${req.user.id}`,
            payment_capture: 1 // auto capture
        };

        const order = await razorpay.orders.create(options);

        res.json({
            success: true,
            data: {
                ...order,
                key_id: process.env.RAZORPAY_KEY_ID // Pass key_id to frontend
            }
        });

    } catch (error) {
        console.error('Razorpay order creation error:', error);
        res.status(500).json({ success: false, error: 'Internal server error allocating payment' });
    }
});

module.exports = router;
