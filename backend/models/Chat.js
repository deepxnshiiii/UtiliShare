const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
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
        participants: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true,
                },
                role: {
                    type: String,
                    enum: ["lender", "borrower"],
                    required: true,
                },
                lastRead: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
        messages: [
            {
                sender: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true,
                },
                message: {
                    type: String,
                    required: true,
                    maxlength: 1000,
                },
                messageType: {
                    type: String,
                    enum: ["text", "image", "location", "system"],
                    default: "text",
                },
                attachments: [
                    {
                        url: String,
                        type: String,
                        name: String,
                    },
                ],
                isRead: {
                    type: Boolean,
                    default: false,
                },
                readAt: Date,
                createdAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
        lastMessageAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

chatSchema.index({ booking: 1 });
chatSchema.index({ "participants.user": 1 });
chatSchema.index({ lastMessageAt: -1 });

module.exports = mongoose.model("Chat", chatSchema);
