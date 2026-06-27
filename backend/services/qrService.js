const QRCode = require("qrcode");
const crypto = require("crypto");

// Generate QR code for booking access
exports.generateAccessPass = async (bookingId, resourceId, userId) => {
    try {
        // Generate unique access code
        const accessCode = crypto.randomBytes(4).toString("hex").toUpperCase();

        // Create data object for QR code
        const qrData = {
            bookingId: bookingId.toString(),
            resourceId: resourceId.toString(),
            userId: userId.toString(),
            accessCode: accessCode,
            timestamp: Date.now(),
        };

        // Generate QR code as data URL
        const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData), {
            errorCorrectionLevel: "H",
            type: "image/png",
            width: 300,
            margin: 1,
        });

        return {
            qrCode: qrCodeDataURL,
            accessCode: accessCode,
            data: qrData,
        };
    } catch (error) {
        console.error("QR Code generation error:", error);
        throw new Error("Failed to generate access pass");
    }
};

// Verify access code
exports.verifyAccessCode = (storedCode, providedCode) => {
    return storedCode === providedCode.toUpperCase();
};

// Generate QR code for any data
exports.generateQRCode = async (data) => {
    try {
        const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(data), {
            errorCorrectionLevel: "M",
            type: "image/png",
            width: 250,
        });
        return qrCodeDataURL;
    } catch (error) {
        console.error("QR Code generation error:", error);
        throw new Error("Failed to generate QR code");
    }
};
