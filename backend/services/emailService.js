const nodemailer = require("nodemailer");

// Create reusable transporter
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
});

// Send email
exports.sendEmail = async (options) => {
    const mailOptions = {
        from: `${process.env.EMAIL_FROM_NAME || "UtiliShare"} <${process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        html: options.html || options.message,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent: ", info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error("Email error: ", error);
        return { success: false, error: error.message };
    }
};

// Email templates
exports.templates = {
    welcome: (name) => `
    <h2>Welcome to UtiliShare!</h2>
    <p>Hi ${name},</p>
    <p>Thank you for joining UtiliShare - your community resource sharing platform.</p>
    <p>Start sharing and borrowing resources in your community today!</p>
    <br>
    <p>Best regards,<br>UtiliShare Team</p>
  `,

    bookingRequest: (
        ownerName,
        borrowerName,
        resourceName,
        startDate,
        endDate,
    ) => `
    <h2>New Booking Request</h2>
    <p>Hi ${ownerName},</p>
    <p><strong>${borrowerName}</strong> has requested to borrow your <strong>${resourceName}</strong>.</p>
    <p><strong>Duration:</strong> ${startDate} to ${endDate}</p>
    <p>Please review and respond to this request in your dashboard.</p>
    <br>
    <p>Best regards,<br>UtiliShare Team</p>
  `,

    bookingAccepted: (borrowerName, resourceName, startDate, accessCode) => `
    <h2>Booking Confirmed!</h2>
    <p>Hi ${borrowerName},</p>
    <p>Your booking for <strong>${resourceName}</strong> has been accepted!</p>
    <p><strong>Start Date:</strong> ${startDate}</p>
    <p><strong>Access Code:</strong> ${accessCode}</p>
    <p>Please use this code to access the resource.</p>
    <br>
    <p>Best regards,<br>UtiliShare Team</p>
  `,

    bookingRejected: (borrowerName, resourceName, reason) => `
    <h2>Booking Request Update</h2>
    <p>Hi ${borrowerName},</p>
    <p>Unfortunately, your booking request for <strong>${resourceName}</strong> has been declined.</p>
    ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
    <p>You can search for similar resources in your area.</p>
    <br>
    <p>Best regards,<br>UtiliShare Team</p>
  `,

    returnReminder: (borrowerName, resourceName, endDate) => `
    <h2>Return Reminder</h2>
    <p>Hi ${borrowerName},</p>
    <p>This is a reminder that your booking for <strong>${resourceName}</strong> ends on <strong>${endDate}</strong>.</p>
    <p>Please make sure to return the resource on time to avoid late penalties.</p>
    <br>
    <p>Best regards,<br>UtiliShare Team</p>
  `,

    damageReport: (ownerName, resourceName, borrowerName) => `
    <h2>Damage Report Filed</h2>
    <p>Hi ${ownerName},</p>
    <p>A damage report has been filed for your resource <strong>${resourceName}</strong> by ${borrowerName}.</p>
    <p>Please review the report and provide your assessment in the dashboard.</p>
    <br>
    <p>Best regards,<br>UtiliShare Team</p>
  `,

    emergencyRequest: (userName, resourceType, location) => `
    <h2>Emergency Resource Request Nearby</h2>
    <p>Hi ${userName},</p>
    <p>There is an emergency request for <strong>${resourceType}</strong> near your location (${location}).</p>
    <p>If you can help, please respond through the app immediately.</p>
    <br>
    <p>Best regards,<br>UtiliShare Team</p>
  `,
};
