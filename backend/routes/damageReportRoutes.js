const express = require("express");
const { protect } = require("../middleware/auth");
const {
    createDamageReport,
    getDamageReports,
    getDamageReport,
    acknowledgeDamageReport,
} = require("../controllers/damageReportController");

const router = express.Router();

router.route("/").post(protect, createDamageReport).get(protect, getDamageReports);
router.route("/:id").get(protect, getDamageReport);
router.route("/:id/acknowledge").put(protect, acknowledgeDamageReport);

module.exports = router;
