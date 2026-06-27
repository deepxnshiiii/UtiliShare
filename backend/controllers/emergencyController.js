const EmergencyRequest = require("../models/EmergencyRequest");
const Notification = require("../models/Notification");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");

// @desc    Create emergency request
// @route   POST /api/emergency
// @access  Private
exports.createEmergency = asyncHandler(async (req, res) => {
    const { resourceType, urgencyLevel, description, address, phone, estimatedHours, lat, lng } = req.body;

    const emergency = await EmergencyRequest.create({
        requester: req.user.id,
        resourceType,
        urgencyLevel: urgencyLevel || "high",
        description,
        location: {
            type: "Point",
            coordinates: [parseFloat(lng) || 0, parseFloat(lat) || 0],
            address,
        },
        contactInfo: { phone },
        duration: { estimatedHours: estimatedHours || 24 },
        status: "open",
    });

    await emergency.populate("requester", "name trustScore");

    res.status(201).json({ success: true, data: emergency });
});

// @desc    Get all open emergencies
// @route   GET /api/emergency
// @access  Public
exports.getEmergencies = asyncHandler(async (req, res) => {
    const { lat, lng } = req.query;

    const emergencies = await EmergencyRequest.find({ isClosed: false })
        .populate("requester", "name trustScore")
        .populate("responses.provider", "name trustScore")
        .sort("-createdAt");

    // If user location provided, calculate distance and sort by nearest
    if (lat && lng) {
        const userLat = parseFloat(lat);
        const userLng = parseFloat(lng);

        const withDistance = emergencies.map((e) => {
            const [eLng, eLat] = e.location.coordinates;
            let distanceKm = null;

            // Only calculate if coordinates are real (not [0,0])
            if (eLat !== 0 || eLng !== 0) {
                const R = 6371;
                const dLat = ((eLat - userLat) * Math.PI) / 180;
                const dLng = ((eLng - userLng) * Math.PI) / 180;
                const a =
                    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos((userLat * Math.PI) / 180) *
                    Math.cos((eLat * Math.PI) / 180) *
                    Math.sin(dLng / 2) * Math.sin(dLng / 2);
                distanceKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            }

            return { ...e.toObject(), distanceKm };
        });

        // Sort: ones with real distance first (nearest), then ones without
        withDistance.sort((a, b) => {
            if (a.distanceKm === null && b.distanceKm === null) return 0;
            if (a.distanceKm === null) return 1;
            if (b.distanceKm === null) return -1;
            return a.distanceKm - b.distanceKm;
        });

        return res.status(200).json({ success: true, count: withDistance.length, data: withDistance });
    }

    res.status(200).json({ success: true, count: emergencies.length, data: emergencies });
});

// @desc    Get my emergency requests
// @route   GET /api/emergency/my
// @access  Private
exports.getMyEmergencies = asyncHandler(async (req, res) => {
    const emergencies = await EmergencyRequest.find({ requester: req.user.id })
        .populate("responses.provider", "name trustScore")
        .sort("-createdAt");

    res.status(200).json({ success: true, data: emergencies });
});

// @desc    Offer help / respond to emergency
// @route   POST /api/emergency/:id/respond
// @access  Private
exports.respondToEmergency = asyncHandler(async (req, res) => {
    const { message, eta } = req.body;

    const emergency = await EmergencyRequest.findById(req.params.id).populate("requester", "name");

    if (!emergency) {
        return res.status(404).json({ success: false, message: "Emergency request not found" });
    }

    if (emergency.requester._id.toString() === req.user.id) {
        return res.status(400).json({ success: false, message: "You cannot respond to your own emergency" });
    }

    if (emergency.status === "fulfilled" || emergency.isClosed) {
        return res.status(400).json({ success: false, message: "This emergency is already fulfilled" });
    }

    // Check if already responded
    const alreadyResponded = emergency.responses.some(
        (r) => r.provider.toString() === req.user.id
    );
    if (alreadyResponded) {
        return res.status(400).json({ success: false, message: "You have already offered help for this emergency" });
    }

    emergency.responses.push({
        provider: req.user.id,
        message,
        eta: eta || 0,
        respondedAt: new Date(),
        isAccepted: false,
    });

    if (emergency.status === "open") {
        emergency.status = "responding";
        emergency.timeline.firstResponseAt = new Date();
    }

    await emergency.save();

    // Notify requester
    await Notification.create({
        recipient: emergency.requester._id,
        type: "emergency_response",
        title: "Someone Offered Help!",
        message: `${req.user.name} has offered to help with your emergency: "${emergency.description.substring(0, 50)}..."`,
        relatedTo: { model: "EmergencyRequest", id: emergency._id },
        priority: "high",
    });

    const io = req.app.get("io");
    if (io) {
        io.to(`user:${emergency.requester._id}`).emit("emergency-response", {
            emergencyId: emergency._id,
            responder: req.user.name,
        });
    }

    res.status(200).json({ success: true, message: "Help offer submitted successfully", data: emergency });
});

// @desc    Accept a response
// @route   PUT /api/emergency/:id/accept/:responseId
// @access  Private (Requester only)
exports.acceptResponse = asyncHandler(async (req, res) => {
    const emergency = await EmergencyRequest.findById(req.params.id)
        .populate("responses.provider", "name");

    if (!emergency) {
        return res.status(404).json({ success: false, message: "Emergency request not found" });
    }

    if (emergency.requester.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: "Only the requester can accept a response" });
    }

    const response = emergency.responses.id(req.params.responseId);
    if (!response) {
        return res.status(404).json({ success: false, message: "Response not found" });
    }

    // Mark this response as accepted
    response.isAccepted = true;
    emergency.acceptedResponse = {
        provider: response.provider._id,
        acceptedAt: new Date(),
    };
    emergency.status = "fulfilled";
    emergency.timeline.fulfilledAt = new Date();
    emergency.isClosed = true;

    await emergency.save();

    // Notify the accepted provider
    await Notification.create({
        recipient: response.provider._id,
        type: "emergency_accepted",
        title: "Your Help Was Accepted!",
        message: `${req.user.name} has accepted your help offer for their emergency. Please contact them soon.`,
        relatedTo: { model: "EmergencyRequest", id: emergency._id },
        priority: "high",
    });

    const io = req.app.get("io");
    if (io) {
        io.to(`user:${response.provider._id}`).emit("emergency-accepted", {
            emergencyId: emergency._id,
        });
    }

    res.status(200).json({ success: true, message: "Response accepted successfully", data: emergency });
});

// @desc    Confirm help received (requester verifies help was given)
// @route   PUT /api/emergency/:id/confirm-help
// @access  Private (Requester only)
exports.confirmHelp = asyncHandler(async (req, res) => {
    const emergency = await EmergencyRequest.findById(req.params.id)
        .populate("acceptedResponse.provider", "name");

    if (!emergency) {
        return res.status(404).json({ success: false, message: "Emergency not found" });
    }

    if (emergency.requester.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: "Only requester can confirm help" });
    }

    if (!emergency.acceptedResponse?.provider) {
        return res.status(400).json({ success: false, message: "No accepted helper found" });
    }

    if (emergency.helpConfirmed) {
        return res.status(400).json({ success: false, message: "Help already confirmed" });
    }

    // Mark help as confirmed
    emergency.helpConfirmed = true;
    emergency.helpConfirmedAt = new Date();
    await emergency.save();

    // Reward helper — increase trust score by 5
    const helper = await User.findById(emergency.acceptedResponse.provider);
    if (helper) {
        helper.trustScore = Math.min(100, (helper.trustScore || 50) + 5);
        helper.stats = helper.stats || {};
        helper.stats.successfulTransactions = (helper.stats.successfulTransactions || 0) + 1;
        await helper.save();
    }

    // Notify helper
    await Notification.create({
        recipient: emergency.acceptedResponse.provider,
        type: "emergency_resolved",
        title: "Help Confirmed! +5 Trust Score 🌟",
        message: `${req.user.name} confirmed that you helped them in an emergency. Your trust score increased by 5!`,
        relatedTo: { model: "EmergencyRequest", id: emergency._id },
        priority: "high",
    });

    res.status(200).json({
        success: true,
        message: "Help confirmed! Helper's trust score has been increased.",
        data: emergency,
    });
});

// @desc    Resolve / close emergency
// @route   PUT /api/emergency/:id/resolve
// @access  Private (Requester only)
exports.resolveEmergency = asyncHandler(async (req, res) => {
    const emergency = await EmergencyRequest.findById(req.params.id);

    if (!emergency) {
        return res.status(404).json({ success: false, message: "Emergency not found" });
    }

    if (emergency.requester.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: "Only requester can resolve" });
    }

    emergency.status = "fulfilled";
    emergency.isClosed = true;
    emergency.timeline.fulfilledAt = new Date();
    await emergency.save();

    res.status(200).json({ success: true, message: "Emergency resolved", data: emergency });
});
