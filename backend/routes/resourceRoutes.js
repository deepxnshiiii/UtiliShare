const express = require("express");
const {
    getResources,
    getResource,
    createResource,
    updateResource,
    deleteResource,
    getNearbyResources,
    getMyResources,
    toggleActive,
} = require("../controllers/resourceController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.route("/").get(getResources).post(protect, createResource);

router.get("/nearby", getNearbyResources);
router.get("/my/listings", protect, getMyResources);

router
    .route("/:id")
    .get(getResource)
    .put(protect, updateResource)
    .delete(protect, deleteResource);

router.put("/:id/toggle-active", protect, toggleActive);

module.exports = router;
