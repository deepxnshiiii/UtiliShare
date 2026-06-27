const Chat = require("../models/Chat");
const Booking = require("../models/Booking");
const asyncHandler = require("../middleware/asyncHandler");

// @desc    Get or create chat for a booking
// @route   GET /api/chats/booking/:bookingId
// @access  Private
exports.getChatByBooking = asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.bookingId)
        .populate("resource")
        .populate("borrower");

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    // Check if user is part of this booking
    if (
        booking.borrower._id.toString() !== req.user.id &&
        booking.resource.owner.toString() !== req.user.id
    ) {
        return res.status(403).json({
            success: false,
            message: "Not authorized to access this chat",
        });
    }

    let chat = await Chat.findOne({ booking: req.params.bookingId })
        .populate("participants.user", "name avatar")
        .populate("resource", "title")
        .populate("messages.sender", "name avatar");

    // Create chat if doesn't exist
    if (!chat) {
        chat = await Chat.create({
            booking: booking._id,
            resource: booking.resource._id,
            participants: [
                {
                    user: booking.borrower._id,
                    role: "borrower",
                },
                {
                    user: booking.resource.owner,
                    role: "lender",
                },
            ],
        });
        chat = await chat.populate("participants.user", "name avatar");
        chat = await chat.populate("resource", "title");
    }

    res.status(200).json({
        success: true,
        data: chat,
    });
});

// @desc    Send message in chat
// @route   POST /api/chats/:chatId/message
// @access  Private
exports.sendMessage = asyncHandler(async (req, res) => {
    const { message, messageType = "text", attachments = [] } = req.body;

    const chat = await Chat.findById(req.params.chatId);

    if (!chat) {
        return res.status(404).json({
            success: false,
            message: "Chat not found",
        });
    }

    // Check if user is participant
    const isParticipant = chat.participants.some(
        (p) => p.user.toString() === req.user.id
    );

    if (!isParticipant) {
        return res.status(403).json({
            success: false,
            message: "Not authorized",
        });
    }

    chat.messages.push({
        sender: req.user.id,
        message,
        messageType,
        attachments,
    });

    chat.lastMessageAt = new Date();
    await chat.save();

    const populatedChat = await Chat.findById(chat._id)
        .populate("messages.sender", "name avatar")
        .populate("participants.user", "name avatar");

    // Emit socket event
    const io = req.app.get("io");
    io.to(`chat_${chat._id}`).emit("newMessage", {
        chatId: chat._id,
        message: populatedChat.messages[populatedChat.messages.length - 1],
    });

    res.status(200).json({
        success: true,
        data: populatedChat,
    });
});

// @desc    Get all chats for user
// @route   GET /api/chats/my
// @access  Private
exports.getMyChats = asyncHandler(async (req, res) => {
    const chats = await Chat.find({
        "participants.user": req.user.id,
        isActive: true,
    })
        .populate("participants.user", "name avatar")
        .populate("resource", "title images")
        .populate("booking", "status startDate endDate")
        .sort({ lastMessageAt: -1 });

    res.status(200).json({
        success: true,
        count: chats.length,
        data: chats,
    });
});

// @desc    Mark messages as read
// @route   PUT /api/chats/:chatId/read
// @access  Private
exports.markAsRead = asyncHandler(async (req, res) => {
    const chat = await Chat.findById(req.params.chatId);

    if (!chat) {
        return res.status(404).json({
            success: false,
            message: "Chat not found",
        });
    }

    // Update participant's lastRead
    const participant = chat.participants.find(
        (p) => p.user.toString() === req.user.id
    );

    if (participant) {
        participant.lastRead = new Date();
    }

    // Mark unread messages as read
    chat.messages.forEach((msg) => {
        if (msg.sender.toString() !== req.user.id && !msg.isRead) {
            msg.isRead = true;
            msg.readAt = new Date();
        }
    });

    await chat.save();

    res.status(200).json({
        success: true,
        message: "Messages marked as read",
    });
});
