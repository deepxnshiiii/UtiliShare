const mongoose = require("mongoose");
const { TRANSACTION_TYPES } = require("../config/constants");

const walletSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        balance: {
            type: Number,
            default: 0,
            min: 0,
        },
        transactions: [
            {
                type: {
                    type: String,
                    enum: Object.values(TRANSACTION_TYPES),
                    required: true,
                },
                amount: {
                    type: Number,
                    required: true,
                },
                description: String,
                relatedTo: {
                    model: {
                        type: String,
                        enum: ["Booking", "DamageReport", "Dispute", "Repair"],
                    },
                    id: mongoose.Schema.Types.ObjectId,
                },
                balanceBefore: Number,
                balanceAfter: Number,
                status: {
                    type: String,
                    enum: ["pending", "completed", "failed", "reversed"],
                    default: "completed",
                },
                metadata: {
                    initiatedBy: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "User",
                    },
                    paymentMethod: String,
                    transactionId: String,
                    notes: String,
                },
                createdAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
        lockedFunds: [
            {
                amount: {
                    type: Number,
                    required: true,
                },
                reason: String,
                relatedTo: {
                    model: String,
                    id: mongoose.Schema.Types.ObjectId,
                },
                lockedAt: {
                    type: Date,
                    default: Date.now,
                },
                expiresAt: Date,
                isReleased: {
                    type: Boolean,
                    default: false,
                },
                releasedAt: Date,
            },
        ],
        totalEarned: {
            type: Number,
            default: 0,
        },
        totalSpent: {
            type: Number,
            default: 0,
        },
        pendingRefunds: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    },
);

// Calculate total locked amount
walletSchema.virtual("totalLocked").get(function () {
    return this.lockedFunds
        .filter((lock) => !lock.isReleased)
        .reduce((sum, lock) => sum + lock.amount, 0);
});

// Calculate available balance
walletSchema.virtual("availableBalance").get(function () {
    return this.balance - this.totalLocked;
});

// Add transaction and update balance
walletSchema.methods.addTransaction = async function (transactionData) {
    const balanceBefore = this.balance;

    // Update balance based on transaction type
    if (
        [TRANSACTION_TYPES.DEPOSIT, TRANSACTION_TYPES.REFUND].includes(
            transactionData.type,
        )
    ) {
        this.balance += transactionData.amount;
        this.totalEarned += transactionData.amount;
    } else if (
        [
            TRANSACTION_TYPES.DEDUCTION,
            TRANSACTION_TYPES.PENALTY,
            TRANSACTION_TYPES.PAYMENT,
        ].includes(transactionData.type)
    ) {
        this.balance -= transactionData.amount;
        this.totalSpent += transactionData.amount;
    }

    const balanceAfter = this.balance;

    this.transactions.push({
        ...transactionData,
        balanceBefore,
        balanceAfter,
    });

    await this.save();
    return this.transactions[this.transactions.length - 1];
};

// Lock funds
walletSchema.methods.lockFunds = async function (
    amount,
    reason,
    relatedTo,
    expiresAt,
) {
    if (this.availableBalance < amount) {
        throw new Error("Insufficient balance to lock funds");
    }

    this.lockedFunds.push({
        amount,
        reason,
        relatedTo,
        expiresAt,
    });

    await this.save();
};

// Release locked funds
walletSchema.methods.releaseLock = async function (lockId) {
    const lock = this.lockedFunds.id(lockId);
    if (lock) {
        lock.isReleased = true;
        lock.releasedAt = new Date();
        await this.save();
    }
};

// Deduct from locked funds
walletSchema.methods.deductFromLock = async function (
    lockId,
    deductionAmount,
    reason,
) {
    const lock = this.lockedFunds.id(lockId);
    if (!lock || lock.isReleased) {
        throw new Error("Lock not found or already released");
    }

    const amountToDeduct = Math.min(deductionAmount, lock.amount);

    // Deduct from balance
    this.balance -= amountToDeduct;

    // Release the lock
    lock.isReleased = true;
    lock.releasedAt = new Date();

    // Add deduction transaction
    await this.addTransaction({
        type: TRANSACTION_TYPES.DEDUCTION,
        amount: amountToDeduct,
        description: reason,
    });

    // If there's remaining locked amount, refund it
    if (lock.amount > amountToDeduct) {
        const refundAmount = lock.amount - amountToDeduct;
        await this.addTransaction({
            type: TRANSACTION_TYPES.REFUND,
            amount: refundAmount,
            description: "Partial deposit refund",
        });
    }

    await this.save();
};

// Indexes
walletSchema.index({ user: 1 }, { unique: true });
walletSchema.index({ "transactions.createdAt": -1 });

module.exports = mongoose.model("Wallet", walletSchema);
