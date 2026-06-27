const mongoose = require("mongoose");
const { DAMAGE_STATUS } = require("../config/constants");

const damageReportSchema = new mongoose.Schema(
    {
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            required: true,
        },
        resource: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Resource",
            required: true,
        },
        reportedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        reportedAgainst: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        status: {
            type: String,
            enum: Object.values(DAMAGE_STATUS),
            default: DAMAGE_STATUS.REPORTED,
        },
        damageDetails: {
            description: {
                type: String,
                required: [true, "Please describe the damage"],
                maxlength: [1000, "Description cannot exceed 1000 characters"],
            },
            severity: {
                type: String,
                enum: ["minor", "moderate", "major", "total"],
                required: true,
            },
            images: [
                {
                    url: String,
                    publicId: String,
                    uploadedAt: Date,
                },
            ],
            affectedParts: [String],
            isUsable: {
                type: Boolean,
                default: true,
            },
        },
        timeline: {
            reportedAt: {
                type: Date,
                default: Date.now,
            },
            acknowledgedAt: Date,
            inspectedAt: Date,
            resolvedAt: Date,
        },
        repairEstimate: {
            estimatedCost: {
                type: Number,
                min: 0,
            },
            estimateProvidedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
            estimateDate: Date,
            quotations: [
                {
                    vendor: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "User",
                    },
                    amount: Number,
                    description: String,
                    validUntil: Date,
                },
            ],
            approvedQuotation: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        },
        actualRepair: {
            repairRequest: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Repair",
            },
            actualCost: Number,
            repairedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
            repairDate: Date,
            invoice: String,
        },
        financials: {
            depositDeduction: {
                amount: {
                    type: Number,
                    default: 0,
                },
                deductedAt: Date,
                isDeducted: {
                    type: Boolean,
                    default: false,
                },
            },
            additionalCharges: {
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
            refundAmount: {
                type: Number,
                default: 0,
            },
        },
        dispute: {
            isDisputed: {
                type: Boolean,
                default: false,
            },
            disputeCase: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Dispute",
            },
            disputedAt: Date,
        },
        investigation: {
            assignedModerator: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
            findings: String,
            evidence: [
                {
                    type: String,
                    description: String,
                    uploadedBy: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "User",
                    },
                    uploadedAt: Date,
                },
            ],
            conclusion: String,
        },
        borrowerResponse: {
            text: String,
            respondedAt: Date,
            acceptsResponsibility: {
                type: Boolean,
                default: null,
            },
        },
        ownerResponse: {
            text: String,
            respondedAt: Date,
            isResolved: {
                type: Boolean,
                default: false,
            },
        },
        resolution: {
            type: String,
            enum: [
                "deposit_deduction",
                "full_payment",
                "partial_payment",
                "no_charge",
                "disputed",
            ],
            default: null,
        },
        resolutionNotes: String,
        attachments: [String],
        isClosed: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    },
);

// Indexes
damageReportSchema.index({ booking: 1 });
damageReportSchema.index({ resource: 1 });
damageReportSchema.index({ reportedBy: 1 });
damageReportSchema.index({ status: 1 });

module.exports = mongoose.model("DamageReport", damageReportSchema);
