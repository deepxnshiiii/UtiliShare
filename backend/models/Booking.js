const mongoose = require("mongoose");
const { BOOKING_STATUS } = require("../config/constants");

const bookingSchema = new mongoose.Schema(
    {
        resource: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Resource",
            required: true,
        },
        borrower: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        startDate: {
            type: Date,
            required: [true, "Please specify start date"],
        },
        endDate: {
            type: Date,
            required: [true, "Please specify end date"],
        },
        status: {
            type: String,
            enum: Object.values(BOOKING_STATUS),
            default: BOOKING_STATUS.PENDING,
        },
        purpose: {
            type: String,
            required: [true, "Please specify the purpose"],
            maxlength: [500, "Purpose cannot exceed 500 characters"],
        },
        deposit: {
            amount: {
                type: Number,
                default: 0,
            },
            isPaid: {
                type: Boolean,
                default: false,
            },
            paidAt: Date,
            refundedAt: Date,
            deductionAmount: {
                type: Number,
                default: 0,
            },
            deductionReason: String,
        },
        rentalFee: {
            amount: {
                type: Number,
                default: 0,
            },
            isPaid: {
                type: Boolean,
                default: false,
            },
            paidAt: Date,
        },
        accessPass: {
            qrCode: String,
            accessCode: String,
            generatedAt: Date,
            expiresAt: Date,
            isUsed: {
                type: Boolean,
                default: false,
            },
            usedAt: Date,
        },
        timeline: {
            requestedAt: {
                type: Date,
                default: Date.now,
            },
            acceptedAt: Date,
            rejectedAt: Date,
            startedAt: Date,
            completedAt: Date,
            cancelledAt: Date,
            expiredAt: Date,
        },
        actualReturn: {
            returnedAt: Date,
            isLate: {
                type: Boolean,
                default: false,
            },
            lateByHours: {
                type: Number,
                default: 0,
            },
            latePenalty: {
                type: Number,
                default: 0,
            },
        },
        pickupDelivery: {
            isDeliveryRequired: {
                type: Boolean,
                default: false,
            },
            pickupLocation: {
                type: {
                    type: String,
                    enum: ["Point"],
                },
                coordinates: [Number],
                address: String,
            },
            deliveryLocation: {
                type: {
                    type: String,
                    enum: ["Point"],
                },
                coordinates: [Number],
                address: String,
            },
            deliveryCharges: {
                type: Number,
                default: 0,
            },
            logisticsRequest: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Logistics",
            },
        },
        condition: {
            beforeUse: {
                notes: String,
                images: [String],
                recordedAt: Date,
                recordedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
            },
            afterUse: {
                notes: String,
                images: [String],
                recordedAt: Date,
                recordedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
            },
        },
        damageReport: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "DamageReport",
        },
        reviewByOwner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Review",
        },
        reviewByBorrower: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Review",
        },
        extensionRequest: {
            isRequested: {
                type: Boolean,
                default: false,
            },
            requestedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
            requestedAt: Date,
            requestedDays: Number,
            newEndDate: Date,
            reason: String,
            status: {
                type: String,
                enum: ["pending", "approved", "rejected"],
            },
            respondedAt: Date,
            respondedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        },
        cancellation: {
            cancelledBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
            reason: String,
            cancelledAt: Date,
            refundIssued: {
                type: Boolean,
                default: false,
            },
        },
        notes: {
            ownerNotes: String,
            borrowerNotes: String,
            systemNotes: [String],
        },
        metadata: {
            sourceIp: String,
            userAgent: String,
            platform: String,
        },
    },
    {
        timestamps: true,
    },
);

// Indexes
bookingSchema.index({ resource: 1, startDate: 1, endDate: 1 });
bookingSchema.index({ borrower: 1, status: 1 });
bookingSchema.index({ owner: 1, status: 1 });
bookingSchema.index({ status: 1, endDate: 1 });

// Check if booking overlaps with existing bookings
bookingSchema.statics.checkAvailability = async function (
    resourceId,
    startDate,
    endDate,
    excludeBookingId = null,
) {
    const query = {
        resource: resourceId,
        status: {
            $in: [
                BOOKING_STATUS.PENDING,
                BOOKING_STATUS.ACCEPTED,
                BOOKING_STATUS.ACTIVE,
            ],
        },
        $or: [
            // New booking starts during existing booking
            {
                startDate: { $lte: startDate },
                endDate: { $gte: startDate },
            },
            // New booking ends during existing booking
            {
                startDate: { $lte: endDate },
                endDate: { $gte: endDate },
            },
            // New booking completely contains existing booking
            {
                startDate: { $gte: startDate },
                endDate: { $lte: endDate },
            },
        ],
    };

    if (excludeBookingId) {
        query._id = { $ne: excludeBookingId };
    }

    const overlappingBookings = await this.find(query);
    return overlappingBookings.length === 0;
};

// Auto-expire pending bookings
bookingSchema.methods.checkExpiry = function () {
    if (this.status === BOOKING_STATUS.PENDING) {
        const expiryMinutes = process.env.AUTO_EXPIRE_MINUTES || 30;
        const expiryTime = new Date(
            this.timeline.requestedAt.getTime() + expiryMinutes * 60000,
        );

        if (new Date() > expiryTime) {
            this.status = BOOKING_STATUS.EXPIRED;
            this.timeline.expiredAt = new Date();
            return true;
        }
    }
    return false;
};

// Calculate late penalty
bookingSchema.methods.calculateLatePenalty = function () {
    if (this.actualReturn.isLate && this.actualReturn.lateByHours > 0) {
        const penaltyPerHour = process.env.LATE_RETURN_PENALTY_PER_HOUR || 50;
        this.actualReturn.latePenalty =
            this.actualReturn.lateByHours * penaltyPerHour;
    }
    return this.actualReturn.latePenalty;
};

module.exports = mongoose.model("Booking", bookingSchema);
