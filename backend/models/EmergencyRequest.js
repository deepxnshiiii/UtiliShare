const mongoose = require("mongoose");

const emergencyRequestSchema = new mongoose.Schema(
    {
        requester: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        resourceType: {
            type: String,
            required: [true, "Please specify resource type"],
            enum: [
                "wheelchair",
                "power_backup",
                "medical_equipment",
                "oxygen_cylinder",
                "first_aid",
                "tools",
                "other",
            ],
        },
        urgencyLevel: {
            type: String,
            enum: ["critical", "high", "medium"],
            default: "high",
        },
        description: {
            type: String,
            required: [true, "Please describe your emergency need"],
            maxlength: [500, "Description cannot exceed 500 characters"],
        },
        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point",
            },
            coordinates: {
                type: [Number],
                required: true,
                index: "2dsphere",
            },
            address: {
                type: String,
                required: true,
            },
        },
        contactInfo: {
            phone: {
                type: String,
                required: true,
            },
            alternatePhone: String,
            email: String,
        },
        duration: {
            estimatedHours: {
                type: Number,
                required: true,
                min: 1,
            },
            startTime: {
                type: Date,
                default: Date.now,
            },
            endTime: Date,
        },
        status: {
            type: String,
            enum: ["open", "responding", "fulfilled", "cancelled", "expired"],
            default: "open",
        },
        responses: [
            {
                provider: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true,
                },
                resource: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Resource",
                },
                message: String,
                eta: Number, // minutes
                respondedAt: {
                    type: Date,
                    default: Date.now,
                },
                isAccepted: {
                    type: Boolean,
                    default: false,
                },
            },
        ],
        acceptedResponse: {
            provider: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
            resource: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Resource",
            },
            acceptedAt: Date,
        },
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
        },
        notifications: {
            radius: {
                type: Number,
                default: 5, // km
            },
            notifiedUsers: [
                {
                    user: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "User",
                    },
                    notifiedAt: Date,
                    hasResponded: {
                        type: Boolean,
                        default: false,
                    },
                },
            ],
        },
        timeline: {
            requestedAt: {
                type: Date,
                default: Date.now,
            },
            firstResponseAt: Date,
            fulfilledAt: Date,
            cancelledAt: Date,
            expiredAt: Date,
        },
        verification: {
            isVerified: {
                type: Boolean,
                default: false,
            },
            verifiedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
            verificationNotes: String,
        },
        feedback: {
            rating: {
                type: Number,
                min: 1,
                max: 5,
            },
            comment: String,
            submittedAt: Date,
        },
        isClosed: {
            type: Boolean,
            default: false,
        },
        helpConfirmed: {
            type: Boolean,
            default: false,
        },
        helpConfirmedAt: Date,
    },
    {
        timestamps: true,
    },
);

// Auto-expire after 24 hours if not fulfilled
emergencyRequestSchema.methods.checkExpiry = function () {
    if (this.status === "open" || this.status === "responding") {
        const expiryTime = new Date(
            this.timeline.requestedAt.getTime() + 24 * 60 * 60 * 1000,
        );

        if (new Date() > expiryTime) {
            this.status = "expired";
            this.timeline.expiredAt = new Date();
            this.isClosed = true;
            return true;
        }
    }
    return false;
};

// Indexes
emergencyRequestSchema.index({ location: "2dsphere" });
emergencyRequestSchema.index({ status: 1, urgencyLevel: 1 });
emergencyRequestSchema.index({ requester: 1 });

module.exports = mongoose.model("EmergencyRequest", emergencyRequestSchema);
