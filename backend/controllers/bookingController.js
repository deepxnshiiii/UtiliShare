const Booking = require("../models/Booking");
const Resource = require("../models/Resource");
const Wallet = require("../models/Wallet");
const Notification = require("../models/Notification");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");
const { generateAccessPass } = require("../services/qrService");
const { BOOKING_STATUS, TRANSACTION_TYPES } = require("../config/constants");

// @desc    Create booking request
// @route   POST /api/bookings
// @access  Private
exports.createBooking = asyncHandler(async (req, res) => {
    const {
        resourceId,
        startDate,
        endDate,
        purpose,
        isDeliveryRequired,
        deliveryLocation,
    } = req.body;

    const resource = await Resource.findById(resourceId).populate("owner");

    if (!resource) {
        return res.status(404).json({
            success: false,
            message: "Resource not found",
        });
    }

    if (!resource.isActive) {
        return res.status(400).json({
            success: false,
            message: "Resource is not available",
        });
    }

    // Check if user is trying to book their own resource
    if (resource.owner._id.toString() === req.user.id) {
        return res.status(400).json({
            success: false,
            message: "You cannot book your own resource",
        });
    }

    // Check trust score eligibility
    if (req.user.trustScore < resource.requirements.minTrustScore) {
        return res.status(403).json({
            success: false,
            message: `This resource requires a minimum trust score of ${resource.requirements.minTrustScore}. Your score: ${req.user.trustScore}`,
        });
    }

    // Check availability
    const isAvailable = await Booking.checkAvailability(
        resourceId,
        startDate,
        endDate,
    );

    if (!isAvailable) {
        return res.status(400).json({
            success: false,
            message: "Resource is not available for the selected dates",
        });
    }

    // Calculate deposit
    const depositAmount = resource.pricing.depositRequired
        ? (resource.pricing.estimatedValue *
              resource.pricing.depositPercentage) /
          100
        : 0;

    // Calculate rental fee based on duration
    const start = new Date(startDate);
    const end = new Date(endDate);
    const durationInHours = Math.ceil((end - start) / (1000 * 60 * 60));
    const durationInDays = Math.ceil(durationInHours / 24);
    
    let rentalFeeAmount = 0;
    if (resource.pricing.feeType === "free") {
        rentalFeeAmount = 0;
    } else if (resource.pricing.feeType === "hourly") {
        rentalFeeAmount = resource.pricing.rentalFee * durationInHours;
    } else if (resource.pricing.feeType === "daily") {
        rentalFeeAmount = resource.pricing.rentalFee * durationInDays;
    } else if (resource.pricing.feeType === "weekly") {
        const weeks = Math.ceil(durationInDays / 7);
        rentalFeeAmount = resource.pricing.rentalFee * weeks;
    }

    // Create booking
    const booking = await Booking.create({
        resource: resourceId,
        borrower: req.user.id,
        owner: resource.owner._id,
        startDate,
        endDate,
        purpose,
        deposit: {
            amount: depositAmount,
            isPaid: false,
        },
        rentalFee: {
            amount: rentalFeeAmount,
            isPaid: false,
        },
        pickupDelivery: {
            isDeliveryRequired,
            deliveryLocation,
        },
    });

    // Create notification for owner
    await Notification.create({
        recipient: resource.owner._id,
        type: "booking_request",
        title: "New Booking Request",
        message: `${req.user.name} wants to borrow your ${resource.title}`,
        relatedTo: {
            model: "Booking",
            id: booking._id,
        },
        priority: "high",
    });

    // Emit socket event
    const io = req.app.get("io");
    if (io) {
        io.to(`user:${resource.owner._id}`).emit("new-booking-request", {
            bookingId: booking._id,
            resource: resource.title,
            borrower: req.user.name,
        });
    }

    res.status(201).json({
        success: true,
        data: booking,
        message: "Booking request created successfully",
    });
});

// @desc    Accept booking
// @route   PUT /api/bookings/:id/accept
// @access  Private
exports.acceptBooking = asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id).populate(
        "resource borrower",
    );

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    if (booking.owner.toString() !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: "Not authorized",
        });
    }

    if (booking.status !== BOOKING_STATUS.PENDING) {
        return res.status(400).json({
            success: false,
            message: "Booking cannot be accepted",
        });
    }

    // Generate access pass
    const accessPass = await generateAccessPass(
        booking._id,
        booking.resource._id,
        booking.borrower._id,
    );

    // Update booking
    booking.status = BOOKING_STATUS.ACCEPTED;
    booking.timeline.acceptedAt = new Date();
    booking.accessPass = {
        qrCode: accessPass.qrCode,
        accessCode: accessPass.accessCode,
        generatedAt: new Date(),
        expiresAt: booking.endDate,
    };

    await booking.save();

    // Create notification for borrower
    await Notification.create({
        recipient: booking.borrower._id,
        type: "booking_accepted",
        title: "Booking Accepted!",
        message: `Your booking for ${booking.resource.title} has been accepted`,
        relatedTo: {
            model: "Booking",
            id: booking._id,
        },
        priority: "high",
    });

    res.status(200).json({
        success: true,
        data: booking,
        message: "Booking accepted successfully",
    });
});

// @desc    Reject booking
// @route   PUT /api/bookings/:id/reject
// @access  Private
exports.rejectBooking = asyncHandler(async (req, res) => {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id).populate(
        "resource borrower",
    );

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    if (booking.owner.toString() !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: "Not authorized",
        });
    }

    booking.status = BOOKING_STATUS.REJECTED;
    booking.timeline.rejectedAt = new Date();
    booking.notes.ownerNotes = reason;

    await booking.save();

    // Create notification
    await Notification.create({
        recipient: booking.borrower._id,
        type: "booking_rejected",
        title: "Booking Declined",
        message: `Your booking for ${booking.resource.title} was declined`,
        relatedTo: {
            model: "Booking",
            id: booking._id,
        },
    });

    res.status(200).json({
        success: true,
        data: booking,
    });
});

// @desc    Start booking
// @route   PUT /api/bookings/:id/start
// @access  Private
exports.startBooking = asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id).populate("resource borrower owner");

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    if (booking.status !== BOOKING_STATUS.ACCEPTED) {
        return res.status(400).json({
            success: false,
            message: "Booking is not in accepted state",
        });
    }

    // Get or create borrower's wallet
    let borrowerWallet = await Wallet.findOne({ user: booking.borrower._id });
    if (!borrowerWallet) {
        borrowerWallet = await Wallet.create({ user: booking.borrower._id });
    }

    // Calculate total amount needed (deposit + rental fee)
    const totalAmount = booking.deposit.amount + booking.rentalFee.amount;

    // Check if wallet has sufficient balance
    if (borrowerWallet.balance < totalAmount) {
        return res.status(400).json({
            success: false,
            message: `Insufficient wallet balance. Required: ₹${totalAmount}, Available: ₹${borrowerWallet.balance}`,
        });
    }

    // Deduct deposit from wallet
    if (booking.deposit.amount > 0 && !booking.deposit.isPaid) {
        const depositBalanceBefore = borrowerWallet.balance;
        borrowerWallet.balance -= booking.deposit.amount;
        borrowerWallet.transactions.push({
            type: TRANSACTION_TYPES.DEDUCTION,
            amount: booking.deposit.amount,
            description: `Security deposit for ${booking.resource.title} (Owner: ${booking.owner.name})`,
            balanceBefore: depositBalanceBefore,
            balanceAfter: borrowerWallet.balance,
            relatedTo: {
                model: "Booking",
                id: booking._id,
            },
            status: "completed",
            metadata: {
                initiatedBy: booking.borrower._id,
                receivedBy: booking.owner._id,
            },
        });

        booking.deposit.isPaid = true;
        booking.deposit.paidAt = new Date();
    }

    // Deduct rental fee from wallet
    if (booking.rentalFee.amount > 0 && !booking.rentalFee.isPaid) {
        const feeBalanceBefore = borrowerWallet.balance;
        borrowerWallet.balance -= booking.rentalFee.amount;
        borrowerWallet.transactions.push({
            type: TRANSACTION_TYPES.PAYMENT,
            amount: booking.rentalFee.amount,
            description: `Rental fee for ${booking.resource.title} (To: ${booking.owner.name})`,
            balanceBefore: feeBalanceBefore,
            balanceAfter: borrowerWallet.balance,
            relatedTo: {
                model: "Booking",
                id: booking._id,
            },
            status: "completed",
            metadata: {
                initiatedBy: booking.borrower._id,
                receivedBy: booking.owner._id,
            },
        });

        booking.rentalFee.isPaid = true;
        booking.rentalFee.paidAt = new Date();
    }

    await borrowerWallet.save();

    booking.status = BOOKING_STATUS.ACTIVE;
    booking.timeline.startedAt = new Date();
    await booking.save();

    res.status(200).json({
        success: true,
        data: booking,
        message: `Booking started. ₹${totalAmount} deducted from your wallet.`,
    });
});

// @desc    Complete booking
// @route   PUT /api/bookings/:id/complete
// @access  Private
exports.completeBooking = asyncHandler(async (req, res) => {
    const { condition, images } = req.body;
    const booking = await Booking.findById(req.params.id).populate("resource borrower owner");

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    const now = new Date();
    booking.status = BOOKING_STATUS.COMPLETED;
    booking.timeline.completedAt = now;
    booking.actualReturn = {
        returnedAt: now,
        isLate: now > booking.endDate,
        lateByHours: Math.max(
            0,
            Math.ceil((now - booking.endDate) / (1000 * 60 * 60)),
        ),
    };

    // Record condition
    if (req.user.id === booking.borrower._id.toString()) {
        booking.condition.afterUse = {
            notes: condition,
            images,
            recordedAt: now,
            recordedBy: req.user.id,
        };
    }

    // Calculate late penalty
    if (booking.actualReturn.isLate) {
        booking.calculateLatePenalty();
    }

    // Get or create wallets
    let borrowerWallet = await Wallet.findOne({ user: booking.borrower._id });
    if (!borrowerWallet) borrowerWallet = await Wallet.create({ user: booking.borrower._id });

    let ownerWallet = await Wallet.findOne({ user: booking.owner._id });
    if (!ownerWallet) ownerWallet = await Wallet.create({ user: booking.owner._id });

    // Calculate early return refund
    let earlyReturnRefund = 0;
    if (booking.rentalFee.isPaid && booking.rentalFee.amount > 0 && now < booking.endDate) {
        const resource = await Resource.findById(booking.resource._id);
        if (resource && resource.pricing.feeType !== "free") {
            const unusedMs = booking.endDate - now;
            const unusedHours = Math.floor(unusedMs / (1000 * 60 * 60));
            const unusedDays = Math.floor(unusedHours / 24);

            if (resource.pricing.feeType === "hourly" && unusedHours > 0) {
                earlyReturnRefund = resource.pricing.rentalFee * unusedHours;
            } else if (resource.pricing.feeType === "daily" && unusedDays > 0) {
                earlyReturnRefund = resource.pricing.rentalFee * unusedDays;
            } else if (resource.pricing.feeType === "weekly") {
                const unusedWeeks = Math.floor(unusedDays / 7);
                if (unusedWeeks > 0) earlyReturnRefund = resource.pricing.rentalFee * unusedWeeks;
            }
            // Cap refund to what was actually paid
            earlyReturnRefund = Math.min(earlyReturnRefund, booking.rentalFee.amount);
        }
    }

    // Refund deposit to borrower
    
    if (booking.deposit.isPaid) {
        const refundAmount = booking.deposit.amount - (booking.deposit.deductionAmount || 0);
        if (refundAmount > 0) {
            const depositBalanceBefore = borrowerWallet.balance;
            borrowerWallet.balance += refundAmount;
            borrowerWallet.transactions.push({
                type: TRANSACTION_TYPES.REFUND,
                amount: refundAmount,
                description: `Deposit refund for ${booking.resource.title} (From: ${booking.owner.name})`,
                balanceBefore: depositBalanceBefore,
                balanceAfter: borrowerWallet.balance,
                relatedTo: { model: "Booking", id: booking._id },
                status: "completed",
                metadata: {
                    initiatedBy: booking.owner._id,
                    receivedBy: booking.borrower._id,
                },
            });
        }
    }

    if (booking.rentalFee.isPaid && booking.rentalFee.amount > 0) {
        const actualRentalIncome = booking.rentalFee.amount - earlyReturnRefund;
        if (actualRentalIncome > 0) {
            const ownerBalanceBefore = ownerWallet.balance;
            ownerWallet.balance += actualRentalIncome;
            ownerWallet.transactions.push({
                type: TRANSACTION_TYPES.DEPOSIT,
                amount: actualRentalIncome,
                description: `Rental income from ${booking.resource.title} (From: ${booking.borrower.name})`,
                balanceBefore: ownerBalanceBefore,
                balanceAfter: ownerWallet.balance,
                relatedTo: { model: "Booking", id: booking._id },
                status: "completed",
                metadata: { initiatedBy: booking.borrower._id, receivedBy: booking.owner._id },
            });
        }
        // Refund unused rental fee to borrower for early return
        if (earlyReturnRefund > 0) {
            const refundBalBefore = borrowerWallet.balance;
            borrowerWallet.balance += earlyReturnRefund;
            borrowerWallet.transactions.push({
                type: TRANSACTION_TYPES.REFUND,
                amount: earlyReturnRefund,
                description: `Early return refund for ${booking.resource.title} (unused time)`,
                balanceBefore: refundBalBefore,
                balanceAfter: borrowerWallet.balance,
                relatedTo: { model: "Booking", id: booking._id },
                status: "completed",
            });
        }
    }

    await borrowerWallet.save();
    await ownerWallet.save();
    await booking.save();

    // Notify borrower
    await Notification.create({
        recipient: booking.borrower._id,
        type: "booking_completed",
        title: "Booking Completed",
        message: `${booking.owner.name} has marked your booking for ${booking.resource.title} as completed.${earlyReturnRefund > 0 ? ` ₹${earlyReturnRefund} refunded for early return.` : ""}`,
        relatedTo: { model: "Booking", id: booking._id },
        priority: "high",
    });

    // Notify owner
    await Notification.create({
        recipient: booking.owner._id,
        type: "booking_completed",
        title: "Booking Completed",
        message: `${booking.borrower.name} has completed the booking for ${booking.resource.title}.${earlyReturnRefund > 0 ? ` ₹${earlyReturnRefund} refunded to borrower for early return.` : ""}`,
        relatedTo: { model: "Booking", id: booking._id },
        priority: "high",
    });

    // Update user stats and trust scores
    const borrowerUser = await User.findById(booking.borrower._id);
    if (borrowerUser) {
        borrowerUser.stats.successfulTransactions += 1;
        if (booking.actualReturn.isLate) {
            borrowerUser.stats.lateReturns += 1;
        }
        borrowerUser.calculateTrustScore();
        await borrowerUser.save();
    }

    const ownerUser = await User.findById(booking.owner._id);
    if (ownerUser) {
        ownerUser.stats.successfulTransactions += 1;
        ownerUser.calculateTrustScore();
        await ownerUser.save();
    }

    res.status(200).json({
        success: true,
        data: booking,
        message: "Booking completed successfully",
    });
});

// @desc    Get my bookings
// @route   GET /api/bookings/my
// @access  Private
exports.getMyBookings = asyncHandler(async (req, res) => {
    const { status, type = "borrowed" } = req.query;

    const query =
        type === "borrowed"
            ? { borrower: req.user.id }
            : { owner: req.user.id };

    if (status) {
        query.status = status;
    }

    const bookings = await Booking.find(query)
        .populate("resource", "title images category location")
        .populate("borrower", "name avatar trustScore")
        .populate("owner", "name avatar trustScore")
        .sort("-createdAt");

    res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings,
    });
});

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id)
        .populate("resource")
        .populate("borrower", "name avatar trustScore phone")
        .populate("owner", "name avatar trustScore phone");

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    // Check authorization
    const isAuthorized =
        booking.borrower._id.toString() === req.user.id ||
        booking.owner._id.toString() === req.user.id ||
        req.user.roles.includes("admin");

    if (!isAuthorized) {
        return res.status(403).json({
            success: false,
            message: "Not authorized to view this booking",
        });
    }

    res.status(200).json({
        success: true,
        data: booking,
    });
});

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = asyncHandler(async (req, res) => {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    const isAuthorized =
        booking.borrower.toString() === req.user.id ||
        booking.owner.toString() === req.user.id;

    if (!isAuthorized) {
        return res.status(403).json({
            success: false,
            message: "Not authorized",
        });
    }

    booking.status = BOOKING_STATUS.CANCELLED;
    booking.timeline.cancelledAt = new Date();
    booking.cancellation = {
        cancelledBy: req.user.id,
        reason,
    };

    await booking.save();

    req.user.stats.cancelledBookings += 1;
    await req.user.calculateTrustScore();
    await req.user.save();

    res.status(200).json({
        success: true,
        data: booking,
    });
});

// @desc    Request booking extension
// @route   POST /api/bookings/:id/request-extension
// @access  Private (Borrower only)
exports.requestExtension = asyncHandler(async (req, res) => {
    const { days, reason } = req.body;

    const booking = await Booking.findById(req.params.id).populate("resource owner borrower");

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    // Only borrower can request extension
    if (booking.borrower._id.toString() !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: "Only borrower can request extension",
        });
    }

    // Can only request extension for active bookings
    if (booking.status !== "active") {
        return res.status(400).json({
            success: false,
            message: "Can only request extension for active bookings",
        });
    }

    // Check if already requested
    if (booking.extensionRequest?.isRequested && booking.extensionRequest?.status === "pending") {
        return res.status(400).json({
            success: false,
            message: "Extension request already pending. Wait for owner to respond.",
        });
    }

    // Calculate new end date
    const newEndDate = new Date(booking.endDate);
    newEndDate.setDate(newEndDate.getDate() + parseInt(days));

    booking.extensionRequest = {
        isRequested: true,
        requestedBy: req.user.id,
        requestedAt: new Date(),
        requestedDays: days,
        newEndDate,
        reason,
        status: "pending",
    };

    await booking.save();

    // Create notification for owner
    await Notification.create({
        recipient: booking.owner._id,
        type: "extension_requested",
        title: "Extension Request",
        message: `${req.user.name} requested ${days} days extension for ${booking.resource.title}`,
        relatedTo: {
            model: "Booking",
            id: booking._id,
        },
    });

    res.status(200).json({
        success: true,
        message: "Extension request sent successfully",
        data: booking,
    });
});

// @desc    Respond to extension request
// @route   PUT /api/bookings/:id/extension-response
// @access  Private (Owner only)
exports.respondToExtension = asyncHandler(async (req, res) => {
    const { approve } = req.body; // true for approve, false for reject

    const booking = await Booking.findById(req.params.id).populate("resource owner borrower");

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    // Only owner can respond
    if (booking.owner._id.toString() !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: "Only resource owner can respond to extension request",
        });
    }

    // Check if extension was requested
    if (!booking.extensionRequest?.isRequested || booking.extensionRequest?.status !== "pending") {
        return res.status(400).json({
            success: false,
            message: "No pending extension request found",
        });
    }

    booking.extensionRequest.status = approve ? "approved" : "rejected";
    booking.extensionRequest.respondedAt = new Date();
    booking.extensionRequest.respondedBy = req.user.id;

    // If approved, update end date and increase rental fee
    if (approve) {
        const oldEndDate = new Date(booking.endDate);
        booking.endDate = booking.extensionRequest.newEndDate;

        // Calculate extra rental fee for the extended days
        const resource = await Resource.findById(booking.resource._id);
        if (resource && resource.pricing.feeType !== "free") {
            const extraDays = booking.extensionRequest.requestedDays;
            const extraHours = extraDays * 24;
            let extraFee = 0;

            if (resource.pricing.feeType === "hourly") {
                extraFee = resource.pricing.rentalFee * extraHours;
            } else if (resource.pricing.feeType === "daily") {
                extraFee = resource.pricing.rentalFee * extraDays;
            } else if (resource.pricing.feeType === "weekly") {
                const extraWeeks = Math.ceil(extraDays / 7);
                extraFee = resource.pricing.rentalFee * extraWeeks;
            }

            if (extraFee > 0) {
                // Deduct extra fee from borrower's wallet
                const borrowerWallet = await Wallet.findOne({ user: booking.borrower._id });
                if (borrowerWallet) {
                    if (borrowerWallet.balance < extraFee) {
                        return res.status(400).json({
                            success: false,
                            message: `Borrower has insufficient wallet balance for extension fee. Required: ₹${extraFee}, Available: ₹${borrowerWallet.balance}`,
                        });
                    }
                    const balBefore = borrowerWallet.balance;
                    borrowerWallet.balance -= extraFee;
                    borrowerWallet.transactions.push({
                        type: TRANSACTION_TYPES.PAYMENT,
                        amount: extraFee,
                        description: `Extension fee for ${resource.title} (${extraDays} extra days)`,
                        balanceBefore: balBefore,
                        balanceAfter: borrowerWallet.balance,
                        relatedTo: { model: "Booking", id: booking._id },
                        status: "completed",
                    });
                    await borrowerWallet.save();
                }
                // Update booking's total rental fee
                booking.rentalFee.amount += extraFee;
            }
        }
    }

    await booking.save();

    // Create notification for borrower
    await Notification.create({
        recipient: booking.borrower._id,
        type: approve ? "extension_approved" : "extension_rejected",
        title: approve ? "Extension Approved" : "Extension Rejected",
        message: approve
            ? `Your extension request for ${booking.resource.title} has been approved. New end date: ${new Date(booking.endDate).toLocaleDateString()}. Extra rental fee has been deducted from your wallet.`
            : `Your extension request for ${booking.resource.title} has been rejected`,
        relatedTo: {
            model: "Booking",
            id: booking._id,
        },
    });

    res.status(200).json({
        success: true,
        message: `Extension request ${approve ? "approved" : "rejected"} successfully`,
        data: booking,
    });
});

// @desc    Notify early return (borrower wants to return early)
// @route   POST /api/bookings/:id/early-return
// @access  Private (Borrower only)
exports.notifyEarlyReturn = asyncHandler(async (req, res) => {
    const { message } = req.body;

    const booking = await Booking.findById(req.params.id).populate("resource owner borrower");

    if (!booking) {
        return res.status(404).json({
            success: false,
            message: "Booking not found",
        });
    }

    // Only borrower can notify early return
    if (booking.borrower._id.toString() !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: "Only borrower can notify early return",
        });
    }

    // Can only notify for active bookings
    if (booking.status !== "active") {
        return res.status(400).json({
            success: false,
            message: "Can only notify early return for active bookings",
        });
    }

    // Create notification for owner
    await Notification.create({
        recipient: booking.owner._id,
        type: "early_return",
        title: "Early Return Notification",
        message: `${req.user.name} wants to return ${booking.resource.title} early. ${message || ""}`,
        relatedTo: {
            model: "Booking",
            id: booking._id,
        },
    });

    res.status(200).json({
        success: true,
        message: "Early return notification sent to owner",
    });
});

