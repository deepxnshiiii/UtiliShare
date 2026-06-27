// Socket.io service for real-time features
module.exports = (io) => {
    // Store connected users
    const users = new Map();

    io.on("connection", (socket) => {
        socket.on("authenticate", (userId) => {
            users.set(userId, socket.id);
            socket.userId = userId;
            socket.join(`user:${userId}`);
        });

        socket.on("join-resource", (resourceId) => {
            socket.join(`resource:${resourceId}`);
        });

        socket.on("leave-resource", (resourceId) => {
            socket.leave(`resource:${resourceId}`);
        });

        socket.on("join-booking", (bookingId) => {
            socket.join(`booking:${bookingId}`);
        });

        socket.on("typing", (data) => {
            socket.to(`dispute:${data.disputeId}`).emit("user-typing", {
                userId: socket.userId,
                isTyping: data.isTyping,
            });
        });

        socket.on("disconnect", () => {
            if (socket.userId) users.delete(socket.userId);
        });
    });

    // Emit functions to be used in controllers
    return {
        // Notify specific user
        notifyUser: (userId, event, data) => {
            const socketId = users.get(userId.toString());
            if (socketId) {
                io.to(`user:${userId}`).emit(event, data);
            }
        },

        // Notify about booking update
        notifyBookingUpdate: (bookingId, data) => {
            io.to(`booking:${bookingId}`).emit("booking-update", data);
        },

        // Notify about resource update
        notifyResourceUpdate: (resourceId, data) => {
            io.to(`resource:${resourceId}`).emit("resource-update", data);
        },

        // Broadcast emergency request to nearby users
        broadcastEmergency: (userIds, data) => {
            userIds.forEach((userId) => {
                io.to(`user:${userId}`).emit("emergency-request", data);
            });
        },

        // Notify about new message in dispute
        notifyDisputeMessage: (disputeId, data) => {
            io.to(`dispute:${disputeId}`).emit("new-message", data);
        },

        // Send live notification
        sendNotification: (userId, notification) => {
            io.to(`user:${userId}`).emit("notification", notification);
        },
    };
};
