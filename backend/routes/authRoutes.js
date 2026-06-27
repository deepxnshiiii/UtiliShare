const express = require("express");
const {
    register,
    login,
    getMe,
    updateDetails,
    updatePassword,
    logout,
} = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/logout", logout);
router.get("/me", protect, getMe);
router.put("/update", protect, updateDetails);
router.put("/update-password", protect, updatePassword);

module.exports = router;
