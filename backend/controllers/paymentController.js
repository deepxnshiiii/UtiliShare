const Razorpay = require("razorpay");
const Payment = require("../models/Payment");
const Wallet = require("../models/Wallet");
const asyncHandler = require("../middleware/asyncHandler");
const crypto = require("crypto");

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Create Razorpay order for wallet recharge
// @route   POST /api/payments/create-order
// @access  Private
exports.createOrder = asyncHandler(async (req, res) => {
    const { amount } = req.body;

    if (!amount || amount < 1) {
        return res.status(400).json({ success: false, message: "Amount must be at least ₹1" });
    }

    try {
        const order = await razorpay.orders.create({
            amount: Math.round(amount * 100),
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        });

        const payment = await Payment.create({
            user: req.user.id,
            amount,
            currency: "INR",
            paymentMethod: "razorpay",
            paymentGateway: "razorpay",
            purpose: "wallet_recharge",
            status: "pending",
            gatewayOrderId: order.id,
        });

        res.status(200).json({
            success: true,
            data: {
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                paymentId: payment._id,
                keyId: process.env.RAZORPAY_KEY_ID,
            },
        });
    } catch (error) {
        return res.status(500).json({ 
            success: false, 
            message: "Failed to create payment order",
            error: error.message 
        });
    }
});

// @desc    Verify payment and add money to wallet
// @route   POST /api/payments/verify
// @access  Private
exports.verifyPayment = asyncHandler(async (req, res) => {
    const { paymentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) {
        return res.status(404).json({ success: false, message: "Payment not found" });
    }

    // Verify signature
    const generatedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(razorpay_order_id + "|" + razorpay_payment_id)
        .digest("hex");

    if (generatedSignature !== razorpay_signature) {
        payment.status = "failed";
        payment.failureReason = "Invalid signature";
        await payment.save();
        return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    payment.status = "completed";
    payment.gatewayPaymentId = razorpay_payment_id;
    payment.gatewaySignature = razorpay_signature;
    await payment.save();

    // Add money to wallet
    let wallet = await Wallet.findOne({ user: req.user.id });
    if (!wallet) {
        wallet = await Wallet.create({ user: req.user.id });
    }

    await wallet.addTransaction({
        type: "deposit",
        amount: payment.amount,
        description: `Wallet recharge via Razorpay`,
        status: "completed",
        metadata: {
            initiatedBy: req.user.id,
            paymentMethod: "razorpay",
            transactionId: razorpay_payment_id,
        },
    });

    res.status(200).json({
        success: true,
        message: `₹${payment.amount} added to wallet successfully`,
        data: wallet,
    });
});

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
exports.getPaymentHistory = asyncHandler(async (req, res) => {
    const payments = await Payment.find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .limit(50);

    res.status(200).json({ success: true, count: payments.length, data: payments });
});
