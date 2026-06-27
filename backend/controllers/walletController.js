const Wallet = require("../models/Wallet");
const asyncHandler = require("../middleware/asyncHandler");
const { TRANSACTION_TYPES } = require("../config/constants");

// @desc    Get user wallet
// @route   GET /api/wallets/my
// @access  Private
exports.getMyWallet = asyncHandler(async (req, res) => {
    let wallet = await Wallet.findOne({ user: req.user.id });

    // Create wallet if it doesn't exist
    if (!wallet) {
        wallet = await Wallet.create({ user: req.user.id });
    }

    res.status(200).json({
        success: true,
        data: wallet,
    });
});

// @desc    Add money to wallet
// @route   POST /api/wallets/add-money
// @access  Private
exports.addMoney = asyncHandler(async (req, res) => {
    return res.status(400).json({
        success: false,
        message: "Please use payment gateway to add money. Use /api/payments/create-order",
    });
});

// @desc    Get transaction history
// @route   GET /api/wallets/transactions
// @access  Private
exports.getTransactions = asyncHandler(async (req, res) => {
    const wallet = await Wallet.findOne({ user: req.user.id });

    if (!wallet) {
        return res.status(200).json({
            success: true,
            data: [],
        });
    }

    res.status(200).json({
        success: true,
        data: wallet.transactions,
    });
});
