const express = require("express");
const { protect } = require("../middleware/auth");
const {
    getMyWallet,
    addMoney,
    getTransactions,
} = require("../controllers/walletController");
const router = express.Router();

router.get("/my", protect, getMyWallet);
router.post("/add-money", protect, addMoney);
router.get("/transactions", protect, getTransactions);

module.exports = router;
