const cron = require("node-cron");
const Booking = require("../models/Booking");
const EmergencyRequest = require("../models/EmergencyRequest");
const Notification = require("../models/Notification");
const { BOOKING_STATUS } = require("../config/constants");

// Auto-expire pending bookings
const expirePendingBookings = cron.schedule(
    "*/10 * * * *",
    async () => {
        try {
            const expiryMinutes = process.env.AUTO_EXPIRE_MINUTES || 30;
            const expiryTime = new Date(Date.now() - expiryMinutes * 60000);

            const result = await Booking.updateMany(
                {
                    status: BOOKING_STATUS.PENDING,
                    "timeline.requestedAt": { $lte: expiryTime },
                },
                {
                    $set: {
                        status: BOOKING_STATUS.EXPIRED,
                        "timeline.expiredAt": new Date(),
                    },
                },
            );

            if (result.modifiedCount > 0) {
                console.log(
                    `✅ Expired ${result.modifiedCount} pending bookings`,
                );
            }
        } catch (error) {
            console.error("Error expiring bookings:", error);
        }
    },
    {
        scheduled: false,
    },
);

// Check for overdue returns and send reminders
const checkOverdueReturns = cron.schedule(
    "0 */6 * * *",
    async () => {
        try {
            const now = new Date();
            const overdueBookings = await Booking.find({
                status: BOOKING_STATUS.ACTIVE,
                endDate: { $lte: now },
                "actualReturn.returnedAt": { $exists: false },
            }).populate("borrower resource");

            for (const booking of overdueBookings) {
                // Send reminder notification
                await Notification.create({
                    recipient: booking.borrower._id,
                    type: "return_reminder",
                    title: "Overdue Return",
                    message: `Your booking for ${booking.resource.title} is overdue. Please return it immediately to avoid penalties.`,
                    priority: "high",
                    relatedTo: {
                        model: "Booking",
                        id: booking._id,
                    },
                });
            }

            if (overdueBookings.length > 0) {
                console.log(
                    `✅ Sent ${overdueBookings.length} overdue return reminders`,
                );
            }
        } catch (error) {
            console.error("Error checking overdue returns:", error);
        }
    },
    {
        scheduled: false,
    },
);

// Send return reminders 24 hours before due
const sendReturnReminders = cron.schedule(
    "0 9 * * *",
    async () => {
        try {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 0, 0, 0);

            const dayAfter = new Date(tomorrow);
            dayAfter.setDate(dayAfter.getDate() + 1);

            const upcomingReturns = await Booking.find({
                status: BOOKING_STATUS.ACTIVE,
                endDate: {
                    $gte: tomorrow,
                    $lt: dayAfter,
                },
                "actualReturn.returnedAt": { $exists: false },
            }).populate("borrower resource");

            for (const booking of upcomingReturns) {
                await Notification.create({
                    recipient: booking.borrower._id,
                    type: "return_reminder",
                    title: "Return Reminder",
                    message: `Your booking for ${booking.resource.title} ends tomorrow. Please prepare to return it on time.`,
                    priority: "medium",
                    relatedTo: {
                        model: "Booking",
                        id: booking._id,
                    },
                });
            }

            if (upcomingReturns.length > 0) {
                console.log(
                    `✅ Sent ${upcomingReturns.length} return reminders`,
                );
            }
        } catch (error) {
            console.error("Error sending return reminders:", error);
        }
    },
    {
        scheduled: false,
    },
);

// Expire emergency requests after 24 hours
const expireEmergencyRequests = cron.schedule(
    "0 * * * *",
    async () => {
        try {
            const emergencyRequests = await EmergencyRequest.find({
                status: { $in: ["open", "responding"] },
                isClosed: false,
            });

            let expiredCount = 0;
            for (const request of emergencyRequests) {
                if (request.checkExpiry()) {
                    await request.save();
                    expiredCount++;
                }
            }

            if (expiredCount > 0) {
                console.log(`✅ Expired ${expiredCount} emergency requests`);
            }
        } catch (error) {
            console.error("Error expiring emergency requests:", error);
        }
    },
    {
        scheduled: false,
    },
);

// Clean up old notifications (older than 30 days)
const cleanupOldNotifications = cron.schedule(
    "0 0 * * 0",
    async () => {
        try {
            const thirtyDaysAgo = new Date(
                Date.now() - 30 * 24 * 60 * 60 * 1000,
            );

            const result = await Notification.deleteMany({
                createdAt: { $lte: thirtyDaysAgo },
                isRead: true,
            });

            console.log(
                `✅ Cleaned up ${result.deletedCount} old notifications`,
            );
        } catch (error) {
            console.error("Error cleaning up notifications:", error);
        }
    },
    {
        scheduled: false,
    },
);

// Start all cron jobs
exports.startAllJobs = () => {
    expirePendingBookings.start();
    checkOverdueReturns.start();
    sendReturnReminders.start();
    expireEmergencyRequests.start();
    cleanupOldNotifications.start();
    console.log("✅ All cron jobs started");
};

// Stop all cron jobs
exports.stopAllJobs = () => {
    expirePendingBookings.stop();
    checkOverdueReturns.stop();
    sendReturnReminders.stop();
    expireEmergencyRequests.stop();
    cleanupOldNotifications.stop();
    console.log("⏸️  All cron jobs stopped");
};
