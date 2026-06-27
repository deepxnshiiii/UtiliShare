const { TRUST_WEIGHTS } = require("../config/constants");

// Calculate trust score based on user activity
exports.calculateTrustScore = (userStats) => {
    let score = 50; // Base score

    const {
        successfulTransactions = 0,
        cancelledBookings = 0,
        damageReports = 0,
        lateReturns = 0,
        totalReviews = 0,
        averageRating = 0,
    } = userStats;

    // Positive factors
    score += successfulTransactions * TRUST_WEIGHTS.SUCCESSFUL_TRANSACTION;

    // Good reviews boost
    if (totalReviews > 0) {
        const ratingBonus = (averageRating - 3) * 5; // -10 to +10
        score += ratingBonus;
    }

    // Negative factors
    score += cancelledBookings * TRUST_WEIGHTS.CANCELLATION;
    score += damageReports * TRUST_WEIGHTS.DAMAGE;
    score += lateReturns * TRUST_WEIGHTS.LATE_RETURN;

    // Keep within bounds
    return Math.max(0, Math.min(100, Math.round(score)));
};

// Get trust level based on score
exports.getTrustLevel = (score) => {
    if (score >= 80) return "excellent";
    if (score >= 60) return "good";
    if (score >= 40) return "fair";
    if (score >= 20) return "poor";
    return "very_poor";
};

// Get trust badge
exports.getTrustBadge = (score) => {
    if (score >= 90) return { name: "Diamond", icon: "💎", color: "#b9f2ff" };
    if (score >= 80) return { name: "Platinum", icon: "🏆", color: "#e5e4e2" };
    if (score >= 70) return { name: "Gold", icon: "🥇", color: "#ffd700" };
    if (score >= 60) return { name: "Silver", icon: "🥈", color: "#c0c0c0" };
    if (score >= 50) return { name: "Bronze", icon: "🥉", color: "#cd7f32" };
    return { name: "Beginner", icon: "🌱", color: "#90ee90" };
};

// Calculate deposit amount based on trust score
exports.calculateDeposit = (
    estimatedValue,
    trustScore,
    depositPercentage = 20,
) => {
    let baseDeposit = (estimatedValue * depositPercentage) / 100;

    // Lower trust = higher deposit
    if (trustScore < 30) {
        baseDeposit *= 1.5;
    } else if (trustScore < 50) {
        baseDeposit *= 1.2;
    } else if (trustScore >= 80) {
        baseDeposit *= 0.8;
    }

    return Math.round(baseDeposit);
};

// Check if user is eligible for resource
exports.checkEligibility = (userTrustScore, requiredTrustScore) => {
    return userTrustScore >= requiredTrustScore;
};
