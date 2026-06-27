const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            default: "INR",
        },
        paymentMethod: {
            type: String,
            enum: ["razorpay", "stripe", "upi", "card", "netbanking", "wallet"],
            required: true,
        },
        paymentGateway: {
            type: String,
            enum: ["razorpay", "stripe"],
            default: "razorpay",
        },
        gatewayOrderId: String,
        gatewayPaymentId: String,
        gatewaySignature: String,
        status: {
            type: String,
            enum: ["pending", "processing", "completed", "failed", "refunded"],
            default: "pending",
        },
        purpose: {
            type: String,
            enum: ["wallet_recharge", "deposit", "rental_fee", "penalty"],
            required: true,
        },
        relatedTo: {
            model: {
                type: String,
                enum: ["Booking", "Wallet"],
            },
            id: mongoose.Schema.Types.ObjectId,
        },
        metadata: {
            upiId: String,
            cardLast4: String,
            bankName: String,
            notes: String,
        },
        failureReason: String,
        refundDetails: {
            refundId: String,
            refundAmount: Number,
            refundedAt: Date,
            reason: String,
        },
    },
    {
        timestamps: true,
    }
);

paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ gatewayOrderId: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model("Payment", paymentSchema);
