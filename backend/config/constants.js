module.exports = {
    // User roles
    USER_ROLES: {
        OWNER: "owner",
        BORROWER: "borrower",
        VOLUNTEER: "volunteer",
        VENDOR: "vendor",
        ADMIN: "admin",
        MODERATOR: "moderator",
        EMERGENCY: "emergency",
    },

    // Resource categories
    RESOURCE_CATEGORIES: {
        TOOLS: "tools",
        PARKING: "parking",
        STUDY_ROOM: "study_room",
        EVENT_EQUIPMENT: "event_equipment",
        APPLIANCES: "appliances",
        FURNITURE: "furniture",
        MEDICAL: "medical",
        ELECTRONICS: "electronics",
        SPORTS: "sports",
    },

    // Resource conditions
    RESOURCE_CONDITIONS: {
        EXCELLENT: "excellent",
        GOOD: "good",
        FAIR: "fair",
        NEEDS_REPAIR: "needs_repair",
    },

    // Booking statuses
    BOOKING_STATUS: {
        PENDING: "pending",
        ACCEPTED: "accepted",
        REJECTED: "rejected",
        ACTIVE: "active",
        COMPLETED: "completed",
        CANCELLED: "cancelled",
        EXPIRED: "expired",
    },

    // Damage report statuses
    DAMAGE_STATUS: {
        REPORTED: "reported",
        UNDER_REVIEW: "under_review",
        ACCEPTED: "accepted",
        DISPUTED: "disputed",
        RESOLVED: "resolved",
    },

    // Dispute statuses
    DISPUTE_STATUS: {
        OPEN: "open",
        UNDER_REVIEW: "under_review",
        RESOLVED: "resolved",
        CLOSED: "closed",
    },

    // Wallet transaction types
    TRANSACTION_TYPES: {
        DEPOSIT: "deposit",
        REFUND: "refund",
        DEDUCTION: "deduction",
        PENALTY: "penalty",
        PAYMENT: "payment",
    },

    // Notification types
    NOTIFICATION_TYPES: {
        BOOKING_REQUEST: "booking_request",
        BOOKING_ACCEPTED: "booking_accepted",
        BOOKING_REJECTED: "booking_rejected",
        BOOKING_COMPLETED: "booking_completed",
        RETURN_REMINDER: "return_reminder",
        DAMAGE_REPORT: "damage_report",
        EMERGENCY_REQUEST: "emergency_request",
        DISPUTE_UPDATE: "dispute_update",
        MAINTENANCE_DUE: "maintenance_due",
        EXTENSION_REQUESTED: "extension_requested",
        EXTENSION_APPROVED: "extension_approved",
        EXTENSION_REJECTED: "extension_rejected",
        EARLY_RETURN: "early_return",
        EMERGENCY_RESPONSE: "emergency_response",
        EMERGENCY_ACCEPTED: "emergency_accepted",
        EMERGENCY_RESOLVED: "emergency_resolved",
    },

    // Trust score weights
    TRUST_WEIGHTS: {
        SUCCESSFUL_TRANSACTION: 2,
        TIMELY_RETURN: 1,
        DAMAGE_FREE: 2,
        GOOD_REVIEW: 1,
        LATE_RETURN: -2,
        DAMAGE: -3,
        CANCELLATION: -1,
    },

    // Default values
    DEFAULTS: {
        TRUST_SCORE: 50,
        DEPOSIT_PERCENTAGE: 20,
        AUTO_EXPIRE_MINUTES: 30,
        EMERGENCY_RADIUS_KM: 5,
        LATE_PENALTY_PER_HOUR: 50,
    },
};
