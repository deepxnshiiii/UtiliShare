const express = require("express");
const { protect } = require("../middleware/auth");
const {
    createEmergency,
    getEmergencies,
    getMyEmergencies,
    respondToEmergency,
    acceptResponse,
    confirmHelp,
    resolveEmergency,
} = require("../controllers/emergencyController");
const router = express.Router();

router.get("/", getEmergencies);
router.post("/", protect, createEmergency);
router.get("/my", protect, getMyEmergencies);
router.post("/:id/respond", protect, respondToEmergency);
router.put("/:id/accept/:responseId", protect, acceptResponse);
router.put("/:id/confirm-help", protect, confirmHelp);
router.put("/:id/resolve", protect, resolveEmergency);

module.exports = router;
