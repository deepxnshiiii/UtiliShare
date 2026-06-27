const asyncHandler = require("../middleware/asyncHandler");
const DamageReport = require("../models/DamageReport");
const Booking = require("../models/Booking");
const Notification = require("../models/Notification");
const User = require("../models/User");
const { DAMAGE_STATUS } = require("../config/constants");

// @desc    Create damage report
// @route   POST /api/damage-reports
// @access  Private
exports.createDamageReport = asyncHandler(async (req, res) => {
    const { bookingId, description, severity, affectedParts, images } = req.body;

    // Get booking
    const booking = await Booking.findById(bookingId).populate("resource borrower owner");

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    // Only owner can report damage
    if (booking.owner._id.toString() !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: "Only resource owner can report damage",
        });
    }

    // Create damage report
    const damageReport = await DamageReport.create({
        booking: bookingId,
        resource: booking.resource._id,
        reportedBy: req.user.id,
        reportedAgainst: booking.borrower._id,
        damageDetails: {
            description,
            severity,
            affectedParts: affectedParts || [],
            images: images || [],
            isUsable: severity !== "total",
        },
    });

    // Link to booking
    booking.damageReport = damageReport._id;
    await booking.save();

    // Update borrower's trust score (damage report penalty)
    const borrowerUser = await User.findById(booking.borrower._id);
    if (borrowerUser) {
        borrowerUser.stats.damageReports += 1;
        borrowerUser.calculateTrustScore();
        await borrowerUser.save();
    }

    // Create notification for borrower
    await Notification.create({
        recipient: booking.borrower._id,
        type: "damage_reported",
        title: "Damage Report Filed",
        message: `A damage report has been filed for ${booking.resource.title}. Severity: ${severity}`,
        relatedTo: {
            model: "DamageReport",
            id: damageReport._id,
        },
    });

    res.status(201).json({
        success: true,
        data: damageReport,
    });
});

// @desc    Get damage reports
// @route   GET /api/damage-reports
// @access  Private
exports.getDamageReports = asyncHandler(async (req, res) => {
    const reports = await DamageReport.find({
        $or: [{ reportedBy: req.user.id }, { reportedAgainst: req.user.id }],
    })
        .populate("booking")
        .populate("resource", "title category")
        .populate("reportedBy", "name email")
        .populate("reportedAgainst", "name email")
        .sort("-createdAt");

    res.status(200).json({
        success: true,
        count: reports.length,
        data: reports,
    });
});

// @desc    Get single damage report
// @route   GET /api/damage-reports/:id
// @access  Private
exports.getDamageReport = asyncHandler(async (req, res) => {
    const report = await DamageReport.findById(req.params.id)
        .populate("booking")
        .populate("resource", "title category")
        .populate("reportedBy", "name email")
        .populate("reportedAgainst", "name email");

    if (!report) {
        return res.status(404).json({
            success: false,
            message: "Damage report not found",
        });
    }

    // Check if user is involved
    if (
        report.reportedBy._id.toString() !== req.user.id &&
        report.reportedAgainst._id.toString() !== req.user.id
    ) {
        return res.status(403).json({
            success: false,
            message: "Not authorized to view this report",
        });
    }

    res.status(200).json({
        success: true,
        data: report,
    });
});

// @desc    Acknowledge damage report
// @route   PUT /api/damage-reports/:id/acknowledge
// @access  Private
exports.acknowledgeDamageReport = asyncHandler(async (req, res) => {
    const report = await DamageReport.findById(req.params.id);

    if (!report) {
        return res.status(404).json({
            success: false,
            message: "Damage report not found",
        });
    }

    // Only reported against can acknowledge
    if (report.reportedAgainst.toString() !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: "Not authorized",
        });
    }

    report.status = DAMAGE_STATUS.ACKNOWLEDGED;
    report.timeline.acknowledgedAt = new Date();
    await report.save();

    res.status(200).json({
        success: true,
        data: report,
    });
});
