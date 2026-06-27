const express = require("express");
const { protect } = require("../middleware/auth");
const router = express.Router();

// Placeholder routes - implement controllers as needed
router.get("/", protect, (req, res) => {
    res.json({ success: true, message: "User routes working" });
});

module.exports = router;
