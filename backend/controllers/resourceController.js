const Resource = require("../models/Resource");
const Review = require("../models/Review");
const asyncHandler = require("../middleware/asyncHandler");

// @desc    Get all resources with filters
// @route   GET /api/resources
// @access  Public
exports.getResources = asyncHandler(async (req, res) => {
    const {
        category,
        search,
        lat,
        lng,
        radius = 10,
        minTrustScore,
        availableNow,
        page = 1,
        limit = 20,
    } = req.query;

    let query = { isActive: true };

    // Category filter
    if (category) {
        query.category = category;
    }

    // Search filter
    if (search) {
        query.$or = [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
            { tags: { $in: [new RegExp(search, "i")] } },
        ];
    }

    // Location-based search
    if (lat && lng) {
        query.location = {
            $near: {
                $geometry: {
                    type: "Point",
                    coordinates: [parseFloat(lng), parseFloat(lat)],
                },
                $maxDistance: radius * 1000, // Convert km to meters
            },
        };
    }

    // Trust score filter
    if (minTrustScore) {
        query["requirements.minTrustScore"] = { $lte: parseInt(minTrustScore) };
    }

    // Pagination
    const skip = (page - 1) * limit;

    const resources = await Resource.find(query)
        .populate("owner", "name avatar trustScore location")
        .limit(parseInt(limit))
        .skip(skip)
        .sort("-createdAt");

    const total = await Resource.countDocuments(query);

    res.status(200).json({
        success: true,
        count: resources.length,
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        data: resources,
    });
});

// @desc    Get single resource
// @route   GET /api/resources/:id
// @access  Public
exports.getResource = asyncHandler(async (req, res) => {
    const resource = await Resource.findById(req.params.id)
        .populate(
            "owner",
            "name avatar trustScore phone location verification stats",
        )
        .populate({
            path: "reviews",
            populate: { path: "reviewer", select: "name avatar" },
        });

    if (!resource) {
        return res.status(404).json({
            success: false,
            message: "Resource not found",
        });
    }

    // Increment view count
    resource.stats.views += 1;
    await resource.save();

    res.status(200).json({
        success: true,
        data: resource,
    });
});

// @desc    Create new resource
// @route   POST /api/resources
// @access  Private
exports.createResource = asyncHandler(async (req, res) => {
    // Add owner to req.body
    req.body.owner = req.user.id;

    const resource = await Resource.create(req.body);

    // Update user stats
    req.user.stats.totalListings += 1;

    // Add owner role if not already present
    if (!req.user.roles.includes("owner")) {
        req.user.roles.push("owner");
    }

    await req.user.save();

    res.status(201).json({
        success: true,
        data: resource,
    });
});

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private
exports.updateResource = asyncHandler(async (req, res) => {
    let resource = await Resource.findById(req.params.id);

    if (!resource) {
        return res.status(404).json({
            success: false,
            message: "Resource not found",
        });
    }

    // Make sure user is resource owner
    if (
        resource.owner.toString() !== req.user.id &&
        !req.user.roles.includes("admin")
    ) {
        return res.status(403).json({
            success: false,
            message: "Not authorized to update this resource",
        });
    }

    resource = await Resource.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    res.status(200).json({
        success: true,
        data: resource,
    });
});

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private
exports.deleteResource = asyncHandler(async (req, res) => {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
        return res.status(404).json({
            success: false,
            message: "Resource not found",
        });
    }

    // Make sure user is resource owner
    if (
        resource.owner.toString() !== req.user.id &&
        !req.user.roles.includes("admin")
    ) {
        return res.status(403).json({
            success: false,
            message: "Not authorized to delete this resource",
        });
    }

    await resource.deleteOne();

    res.status(200).json({
        success: true,
        message: "Resource deleted successfully",
    });
});

// @desc    Get nearby resources
// @route   GET /api/resources/nearby
// @access  Public
exports.getNearbyResources = asyncHandler(async (req, res) => {
    const { lat, lng, radius = 5, category } = req.query;

    if (!lat || !lng) {
        return res.status(400).json({
            success: false,
            message: "Please provide latitude and longitude",
        });
    }

    const query = {
        isActive: true,
        location: {
            $near: {
                $geometry: {
                    type: "Point",
                    coordinates: [parseFloat(lng), parseFloat(lat)],
                },
                $maxDistance: radius * 1000,
            },
        },
    };

    if (category) {
        query.category = category;
    }

    const resources = await Resource.find(query)
        .populate("owner", "name avatar trustScore")
        .limit(50);

    res.status(200).json({
        success: true,
        count: resources.length,
        data: resources,
    });
});

// @desc    Get my resources
// @route   GET /api/resources/my/listings
// @access  Private
exports.getMyResources = asyncHandler(async (req, res) => {
    const resources = await Resource.find({ owner: req.user.id }).sort(
        "-createdAt",
    );

    res.status(200).json({
        success: true,
        count: resources.length,
        data: resources,
    });
});

// @desc    Toggle resource active status
// @route   PUT /api/resources/:id/toggle-active
// @access  Private
exports.toggleActive = asyncHandler(async (req, res) => {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
        return res.status(404).json({
            success: false,
            message: "Resource not found",
        });
    }

    if (resource.owner.toString() !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: "Not authorized",
        });
    }

    resource.isActive = !resource.isActive;
    await resource.save();

    res.status(200).json({
        success: true,
        data: resource,
    });
});
