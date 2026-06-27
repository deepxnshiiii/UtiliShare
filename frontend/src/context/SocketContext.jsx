import React, { createContext, useContext, useEffect, useState } from "react";
import io from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext();

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error("useSocket must be used within SocketProvider");
    }
    return context;
};

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);
    const { user, isAuthenticated } = useAuth();

    useEffect(() => {
        if (isAuthenticated && user) {
            // Initialize socket connection
            const newSocket = io(
                import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
                {
                    transports: ["websocket"],
                    reconnection: true,
                    reconnectionDelay: 1000,
                    reconnectionAttempts: 5,
                },
            );

            newSocket.on("connect", () => {
                setConnected(true);
                newSocket.emit("authenticate", user.id);
            });

            newSocket.on("disconnect", () => {
                setConnected(false);
            });

            setSocket(newSocket);

            return () => {
                newSocket.close();
            };
        } else if (socket) {
            socket.close();
            setSocket(null);
            setConnected(false);
        }
    }, [isAuthenticated, user]);

    // Helper functions
    const joinResource = (resourceId) => {
        if (socket && connected) {
            socket.emit("join-resource", resourceId);
        }
    };

    const leaveResource = (resourceId) => {
        if (socket && connected) {
            socket.emit("leave-resource", resourceId);
        }
    };

    const joinBooking = (bookingId) => {
        if (socket && connected) {
            socket.emit("join-booking", bookingId);
        }
    };

    const on = (event, callback) => {
        if (socket) {
            socket.on(event, callback);
        }
    };

    const off = (event, callback) => {
        if (socket) {
            socket.off(event, callback);
        }
    };

    const emit = (event, data) => {
        if (socket && connected) {
            socket.emit(event, data);
        }
    };

    const value = {
        socket,
        connected,
        joinResource,
        leaveResource,
        joinBooking,
        on,
        off,
        emit,
    };

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketContext;
