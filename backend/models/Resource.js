const mongoose = require("mongoose");
const {
    RESOURCE_CATEGORIES,
    RESOURCE_CONDITIONS,
} = require("../config/constants");

const resourceSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: [true, "Please add a title"],
            trim: true,
            maxlength: [100, "Title cannot be more than 100 characters"],
        },
        description: {
            type: String,
            required: [true, "Please add a description"],
            maxlength: [
                1000,
                "Description cannot be more than 1000 characters",
            ],
        },
        category: {
            type: String,
            required: [true, "Please select a category"],
            enum: Object.values(RESOURCE_CATEGORIES),
        },
        subCategory: {
            type: String,
            trim: true,
        },
        condition: {
            type: String,
            enum: Object.values(RESOURCE_CONDITIONS),
            default: RESOURCE_CONDITIONS.GOOD,
        },
        images: [
            {
                url: String,
                publicId: String,
            },
        ],
        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point",
            },
            coordinates: {
                type: [Number], // [longitude, latitude]
                index: "2dsphere",
                required: true,
            },
            formattedAddress: String,
            city: String,
            state: String,
        },
        availability: {
            type: {
                type: String,
                enum: ["instant", "scheduled"],
                default: "scheduled",
            },
            schedule: [
                {
                    dayOfWeek: {
                        type: Number, // 0-6 (Sunday-Saturday)
                        min: 0,
                        max: 6,
                    },
                    startTime: String, // HH:MM format
                    endTime: String, // HH:MM format
                },
            ],
            blockDates: [
                {
                    startDate: Date,
                    endDate: Date,
                    reason: String,
                },
            ],
            isRecurring: {
                type: Boolean,
                default: false,
            },
        },
        pricing: {
            depositRequired: {
                type: Boolean,
                default: true,
            },
            depositAmount: {
                type: Number,
                min: 0,
            },
            depositPercentage: {
                type: Number,
                min: 0,
                max: 100,
                default: 20,
            },
            estimatedValue: {
                type: Number,
                required: true,
                min: 0,
            },
            rentalFee: {
                type: Number,
                default: 0,
                min: 0,
            },
            feeType: {
                type: String,
                enum: ["free", "hourly", "daily", "weekly"],
                default: "free",
            },
        },
        specifications: {
            brand: String,
            model: String,
            yearOfPurchase: Number,
            weight: Number,
            dimensions: {
                length: Number,
                width: Number,
                height: Number,
                unit: {
                    type: String,
                    enum: ["cm", "inch", "m"],
                    default: "cm",
                },
            },
            color: String,
            material: String,
            customFields: [
                {
                    key: String,
                    value: String,
                },
            ],
        },
        visibility: {
            type: String,
            enum: ["public", "community", "group", "private"],
            default: "public",
        },
        allowedGroups: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Group",
            },
        ],
        requirements: {
            minTrustScore: {
                type: Number,
                default: 30,
                min: 0,
                max: 100,
            },
            requiresApproval: {
                type: Boolean,
                default: true,
            },
            maxBookingDuration: Number, // in hours
            advanceNoticeHours: {
                type: Number,
                default: 2,
            },
        },
        lifecycle: {
            totalUses: {
                type: Number,
                default: 0,
            },
            totalHoursUsed: {
                type: Number,
                default: 0,
            },
            lastUsedDate: Date,
            lastMaintenanceDate: Date,
            nextMaintenanceDue: Date,
            maintenanceHistory: [
                {
                    date: Date,
                    type: String,
                    cost: Number,
                    vendor: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "User",
                    },
                    notes: String,
                },
            ],
            retirementDate: Date,
            isRetired: {
                type: Boolean,
                default: false,
            },
        },
        stats: {
            views: {
                type: Number,
                default: 0,
            },
            bookings: {
                type: Number,
                default: 0,
            },
            completedBookings: {
                type: Number,
                default: 0,
            },
            averageRating: {
                type: Number,
                default: 0,
                min: 0,
                max: 5,
            },
            totalReviews: {
                type: Number,
                default: 0,
            },
        },
        tags: [String],
        isActive: {
            type: Boolean,
            default: true,
        },
        isEmergencyResource: {
            type: Boolean,
            default: false,
        },
        insuranceOptIn: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    },
);

// Create indexes for geospatial queries
resourceSchema.index({ location: "2dsphere" });
resourceSchema.index({ category: 1, isActive: 1 });
resourceSchema.index({ owner: 1 });

// Virtual for reviews
resourceSchema.virtual("reviews", {
    ref: "Review",
    localField: "_id",
    foreignField: "resource",
    justOne: false,
});

// Update average rating when reviews change
resourceSchema.methods.updateAverageRating = async function () {
    const Review = mongoose.model("Review");
    const stats = await Review.aggregate([
        { $match: { resource: this._id } },
        {
            $group: {
                _id: "$resource",
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 },
            },
        },
    ]);

    if (stats.length > 0) {
        this.stats.averageRating = Math.round(stats[0].averageRating * 10) / 10;
        this.stats.totalReviews = stats[0].totalReviews;
    } else {
        this.stats.averageRating = 0;
        this.stats.totalReviews = 0;
    }

    await this.save();
};

module.exports = mongoose.model("Resource", resourceSchema);
