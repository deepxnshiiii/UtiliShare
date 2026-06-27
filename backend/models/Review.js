const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        resource: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Resource",
            required: true,
        },
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            required: true,
        },
        reviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        reviewee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        reviewType: {
            type: String,
            enum: ["resource", "user"],
            required: true,
        },
        rating: {
            type: Number,
            required: [true, "Please add a rating"],
            min: 1,
            max: 5,
        },
        categories: {
            condition: {
                type: Number,
                min: 1,
                max: 5,
            },
            communication: {
                type: Number,
                min: 1,
                max: 5,
            },
            timeliness: {
                type: Number,
                min: 1,
                max: 5,
            },
            cleanliness: {
                type: Number,
                min: 1,
                max: 5,
            },
        },
        comment: {
            type: String,
            maxlength: [500, "Comment cannot exceed 500 characters"],
        },
        images: [String],
        isEdited: {
            type: Boolean,
            default: false,
        },
        editedAt: Date,
        response: {
            text: String,
            respondedAt: Date,
        },
        helpful: {
            count: {
                type: Number,
                default: 0,
            },
            users: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
            ],
        },
        isVerifiedBooking: {
            type: Boolean,
            default: true,
        },
        isFlagged: {
            type: Boolean,
            default: false,
        },
        flagReason: String,
    },
    {
        timestamps: true,
    },
);

// Indexes
reviewSchema.index({ resource: 1, createdAt: -1 });
reviewSchema.index({ reviewer: 1 });
reviewSchema.index({ reviewee: 1 });
reviewSchema.index({ booking: 1 }, { unique: true });

// Prevent duplicate reviews for same booking
reviewSchema.index({ booking: 1, reviewer: 1 }, { unique: true });

// Update resource average rating after review save
reviewSchema.post("save", async function () {
    const Resource = mongoose.model("Resource");
    const resource = await Resource.findById(this.resource);
    if (resource) {
        await resource.updateAverageRating();
    }
});

// Update resource average rating after review remove
reviewSchema.post("remove", async function () {
    const Resource = mongoose.model("Resource");
    const resource = await Resource.findById(this.resource);
    if (resource) {
        await resource.updateAverageRating();
    }
});

module.exports = mongoose.model("Review", reviewSchema);
