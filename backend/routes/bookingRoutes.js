const express = require("express");
const {
    createBooking,
    acceptBooking,
    rejectBooking,
    startBooking,
    completeBooking,
    getMyBookings,
    getBooking,
    cancelBooking,
    requestExtension,
    respondToExtension,
    notifyEarlyReturn,
} = require("../controllers/bookingController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.route("/").post(createBooking);

router.get("/my", getMyBookings);

router.route("/:id").get(getBooking);

router.put("/:id/accept", acceptBooking);
router.put("/:id/reject", rejectBooking);
router.put("/:id/start", startBooking);
router.put("/:id/complete", completeBooking);
router.put("/:id/cancel", cancelBooking);
router.post("/:id/request-extension", requestExtension);
router.put("/:id/extension-response", respondToExtension);
router.post("/:id/early-return", notifyEarlyReturn);

module.exports = router;
