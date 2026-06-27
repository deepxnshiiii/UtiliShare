const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { USER_ROLES } = require("../config/constants");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Please add a name"],
            trim: true,
            maxlength: [50, "Name cannot be more than 50 characters"],
        },
        email: {
            type: String,
            required: [true, "Please add an email"],
            unique: true,
            lowercase: true,
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                "Please add a valid email",
            ],
        },
        password: {
            type: String,
            required: [true, "Please add a password"],
            minlength: 6,
            select: false,
        },
        phone: {
            type: String,
            required: [true, "Please add a phone number"],
            match: [/^[0-9]{10}$/, "Please add a valid 10-digit phone number"],
        },
        roles: [
            {
                type: String,
                enum: Object.values(USER_ROLES),
                default: [USER_ROLES.BORROWER],
            },
        ],
        avatar: {
            type: String,
            default: "default-avatar.png",
        },
        bio: {
            type: String,
            maxlength: [500, "Bio cannot be more than 500 characters"],
            default: "",
        },
        address: {
            street: String,
            city: String,
            state: String,
            zipCode: String,
            country: {
                type: String,
                default: "India",
            },
        },
        location: {
            type: {
                type: String,
                enum: ["Point"],
                default: "Point",
            },
            coordinates: {
                type: [Number], // [longitude, latitude]
                index: "2dsphere",
            },
            formattedAddress: String,
        },
        trustScore: {
            type: Number,
            default: 50,
            min: 0,
            max: 100,
        },
        verification: {
            isEmailVerified: {
                type: Boolean,
                default: false,
            },
            isPhoneVerified: {
                type: Boolean,
                default: false,
            },
            isIDVerified: {
                type: Boolean,
                default: false,
            },
            idDocument: String,
        },
        stats: {
            totalListings: {
                type: Number,
                default: 0,
            },
            totalBookings: {
                type: Number,
                default: 0,
            },
            successfulTransactions: {
                type: Number,
                default: 0,
            },
            cancelledBookings: {
                type: Number,
                default: 0,
            },
            damageReports: {
                type: Number,
                default: 0,
            },
            lateReturns: {
                type: Number,
                default: 0,
            },
        },
        gamification: {
            badges: [
                {
                    name: String,
                    icon: String,
                    earnedAt: Date,
                },
            ],
            points: {
                type: Number,
                default: 0,
            },
            level: {
                type: Number,
                default: 1,
            },
            streak: {
                current: {
                    type: Number,
                    default: 0,
                },
                longest: {
                    type: Number,
                    default: 0,
                },
                lastActivity: Date,
            },
        },
        preferences: {
            notifications: {
                email: {
                    type: Boolean,
                    default: true,
                },
                push: {
                    type: Boolean,
                    default: true,
                },
                sms: {
                    type: Boolean,
                    default: false,
                },
            },
            maxRadius: {
                type: Number,
                default: 10, // km
            },
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        lastLogin: Date,
    },
    {
        timestamps: true,
    },
);

// Encrypt password using bcrypt
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function () {
    return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
    });
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Calculate trust score based on activity
userSchema.methods.calculateTrustScore = function () {
    const { successfulTransactions, cancelledBookings, damageReports, lateReturns } =
        this.stats;

    let score = 50; // Base score
    score += successfulTransactions * 2;
    score -= cancelledBookings * 1;
    score -= damageReports * 3;
    score -= (lateReturns || 0) * 2; // Late return penalty

    // Keep within bounds
    this.trustScore = Math.max(0, Math.min(100, score));
    return this.trustScore;
};

module.exports = mongoose.model("User", userSchema);
