const express = require("express");
const { protect } = require("../middleware/auth");
const Notification = require("../models/Notification");
const asyncHandler = require("../middleware/asyncHandler");
const router = express.Router();

// Get all notifications for current user
router.get(
    "/",
    protect,
    asyncHandler(async (req, res) => {
        const notifications = await Notification.find({
            recipient: req.user.id,
        })
            .sort("-createdAt")
            .limit(50);

        res.json({
            success: true,
            count: notifications.length,
            data: notifications,
        });
    })
);

// Mark notification as read
router.put(
    "/:id/read",
    protect,
    asyncHandler(async (req, res) => {
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        if (notification.recipient.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Not authorized",
            });
        }

        notification.isRead = true;
        notification.readAt = new Date();
        await notification.save();

        res.json({
            success: true,
            data: notification,
        });
    })
);

// Mark all as read
router.put(
    "/read-all",
    protect,
    asyncHandler(async (req, res) => {
        await Notification.updateMany(
            { recipient: req.user.id, isRead: false },
            { isRead: true, readAt: new Date() }
        );

        res.json({
            success: true,
            message: "All notifications marked as read",
        });
    })
);

// Delete notification
router.delete(
    "/:id",
    protect,
    asyncHandler(async (req, res) => {
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        if (notification.recipient.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Not authorized",
            });
        }

        await notification.deleteOne();

        res.json({
            success: true,
            message: "Notification deleted",
        });
    })
);

// Clear all notifications
router.delete(
    "/",
    protect,
    asyncHandler(async (req, res) => {
        await Notification.deleteMany({ recipient: req.user.id });

        res.json({
            success: true,
            message: "All notifications cleared",
        });
    })
);

module.exports = router;
