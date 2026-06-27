const express = require("express");
const router = express.Router();
const {
    getChatByBooking,
    sendMessage,
    getMyChats,
    markAsRead,
} = require("../controllers/chatController");
const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/my", getMyChats);
router.get("/booking/:bookingId", getChatByBooking);
router.post("/:chatId/message", sendMessage);
router.put("/:chatId/read", markAsRead);

module.exports = router;
