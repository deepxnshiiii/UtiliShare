import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { FaBell, FaCheck, FaTrash, FaClock } from "react-icons/fa";
import { toast } from "react-toastify";
import axios from "axios";
import { Link } from "react-router-dom";

function Notifications() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadNotifications();
    }, []);

    async function loadNotifications() {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/notifications`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNotifications(res.data.data || []);
            window.dispatchEvent(new Event('notificationUpdate'));
        } catch (error) {
            toast.error("Failed to load notifications");
        } finally {
            setLoading(false);
        }
    }

    async function markAsRead(id) {
        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `${import.meta.env.VITE_API_URL}/api/notifications/${id}/read`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNotifications(
                notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n))
            );
            window.dispatchEvent(new Event('notificationUpdate'));
            toast.success("Marked as read");
        } catch (error) {
            toast.error("Failed to mark as read");
        }
    }

    async function markAllAsRead() {
        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `${import.meta.env.VITE_API_URL}/api/notifications/read-all`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
            window.dispatchEvent(new Event('notificationUpdate'));
            toast.success("All notifications marked as read");
        } catch (error) {
            toast.error("Failed to mark all as read");
        }
    }

    async function deleteNotification(id) {
        try {
            const token = localStorage.getItem("token");
            await axios.delete(
                `${import.meta.env.VITE_API_URL}/api/notifications/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNotifications(notifications.filter((n) => n._id !== id));
            window.dispatchEvent(new Event('notificationUpdate'));
            toast.success("Notification deleted");
        } catch (error) {
            toast.error("Failed to delete notification");
        }
    }

    async function clearAll() {
        try {
            const token = localStorage.getItem("token");
            // Delete all notifications one by one since there's no bulk delete endpoint
            const deletePromises = notifications.map(n => 
                axios.delete(
                    `${import.meta.env.VITE_API_URL}/api/notifications/${n._id}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                )
            );
            await Promise.all(deletePromises);
            setNotifications([]);
            window.dispatchEvent(new Event('notificationUpdate'));
            toast.success("All notifications cleared");
        } catch (error) {
            toast.error("Failed to clear notifications");
        }
    }

    const filteredNotifications = notifications.filter((n) => {
        if (filter === "unread") return !n.isRead;
        if (filter === "read") return n.isRead;
        return true;
    });

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    function getNotificationIcon(type) {
        const icons = {
            booking_request: "🔔",
            booking_accepted: "✅",
            booking_rejected: "❌",
            return_reminder: "⏰",
            damage_report: "⚠️",
            emergency_request: "🚨",
            dispute_update: "⚖️",
            maintenance_due: "🔧",
            extension_requested: "📅",
            extension_approved: "✅",
            extension_rejected: "❌",
            early_return: "🔄",
            booking_completed: "🏁",
            emergency_response: "🤝",
            emergency_accepted: "✅",
            emergency_resolved: "🏁",
        };
        return icons[type] || "📢";
    }

    function getTimeAgo(date) {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);
        const intervals = {
            year: 31536000,
            month: 2592000,
            week: 604800,
            day: 86400,
            hour: 3600,
            minute: 60,
        };

        for (const [unit, secondsInUnit] of Object.entries(intervals)) {
            const interval = Math.floor(seconds / secondsInUnit);
            if (interval >= 1) {
                return `${interval} ${unit}${interval > 1 ? "s" : ""} ago`;
            }
        }
        return "Just now";
    }

    if (loading) {
        return (
            <div className="min-h-screen py-10 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 text-slate-900 dark:text-slate-100">
                <div className="max-w-4xl mx-auto text-slate-900 dark:text-slate-100">
                    <div className="text-center py-20 text-slate-900 dark:text-slate-100" >
                        Loading notifications...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 text-slate-900 dark:text-slate-100">
            <div className="max-w-4xl mx-auto text-slate-900 dark:text-slate-100">
                <div className="flex items-center justify-between mb-8 flex-wrap gap-4 text-slate-900 dark:text-slate-100">
                    <div className="flex items-center gap-4 text-slate-900 dark:text-slate-100">
                        <h1 className="text-4xl font-extrabold flex items-center gap-3 text-slate-900 dark:text-slate-100" >
                            <FaBell className="text-primary-500" />{" "}
                            Notifications
                        </h1>
                        {unreadCount > 0 && (
                            <span className="px-4 py-2 bg-red-500 text-white rounded-full text-sm font-bold">
                                {unreadCount} unread
                            </span>
                        )}
                    </div>
                    <div className="flex gap-3 text-slate-900 dark:text-slate-100">
                        <button
                            className="px-4 py-2 border-2 border-primary-500 text-primary-500 font-semibold rounded-lg hover:bg-primary-50 dark:hover:bg-slate-700 transition-all flex items-center gap-2"
                            onClick={markAllAsRead}
                        >
                            <FaCheck /> Mark all as read
                        </button>
                        <button
                            className="px-4 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-all flex items-center gap-2"
                            onClick={clearAll}
                        >
                            <FaTrash /> Clear all
                        </button>
                    </div>
                </div>

                <div className="flex gap-3 mb-8 text-slate-900 dark:text-slate-100">
                    <button
                        className={`px-6 py-3 rounded-lg font-semibold transition-all ${filter === "all" ? "bg-primary-500 text-white" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"}`}
                        onClick={() => setFilter("all")}
                    >
                        All ({notifications.length})
                    </button>
                    <button
                        className={`px-6 py-3 rounded-lg font-semibold transition-all ${filter === "unread" ? "bg-primary-500 text-white" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"}`}
                        onClick={() => setFilter("unread")}
                    >
                        Unread ({unreadCount})
                    </button>
                    <button
                        className={`px-6 py-3 rounded-lg font-semibold transition-all ${filter === "read" ? "bg-primary-500 text-white" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"}`}
                        onClick={() => setFilter("read")}
                    >
                        Read ({notifications.length - unreadCount})
                    </button>
                </div>

                <div className="space-y-4 text-slate-900 dark:text-slate-100">
                    {filteredNotifications.length === 0 ? (
                        <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl shadow-md text-slate-900 dark:text-slate-100">
                            <FaBell className="text-6xl text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                            <h3 className="text-2xl font-bold mb-2 text-slate-900 dark:text-slate-100" >
                                No notifications
                            </h3>
                            <p >
                                You're all caught up!
                            </p>
                        </div>
                    ) : (
                        filteredNotifications.map((notification) => {
                            // Determine which tab to show based on notification type
                            let notificationLink = null;
                            if (notification.relatedTo?.model === "Booking") {
                                const ownerTypes = ["booking_request", "extension_requested", "early_return"];
                                const viewParam = ownerTypes.includes(notification.type) ? "owned" : "borrowed";
                                notificationLink = `/bookings?view=${viewParam}`;
                            } else if (notification.relatedTo?.model === "EmergencyRequest") {
                                const emergencyOwnerTypes = ["emergency_response"];
                                notificationLink = emergencyOwnerTypes.includes(notification.type)
                                    ? `/emergency?tab=mine`
                                    : `/emergency`;
                            }
                            
                            const NotificationContent = (
                                <div
                                    className={`bg-white dark:bg-slate-800 p-5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-start gap-4 border-l-4 ${notification.isRead
                                            ? "border-slate-300 dark:border-slate-600"
                                            : "border-primary-500 bg-primary-50 dark:bg-slate-700"
                                        }`}
                                >
                                    <div className="text-4xl flex-shrink-0">
                                        {getNotificationIcon(notification.type)}
                                    </div>
                                    <div className="flex-1 text-slate-900 dark:text-slate-100">
                                        <h4 className="text-lg font-bold mb-1">
                                            {notification.title}
                                        </h4>
                                        <p className="mb-2 text-slate-700 dark:text-slate-300">
                                            {notification.message}
                                        </p>
                                        <span className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                            <FaClock /> {getTimeAgo(notification.createdAt)}
                                        </span>
                                    </div>
                                    <div className="flex gap-2 flex-shrink-0">
                                        {!notification.isRead && (
                                            <button
                                                className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-all text-primary-500"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    markAsRead(notification._id);
                                                }}
                                                title="Mark as read"
                                            >
                                                <FaCheck />
                                            </button>
                                        )}
                                        <button
                                            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-all text-red-500"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                deleteNotification(notification._id);
                                            }}
                                            title="Delete"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                            );

                            return notificationLink ? (
                                <Link key={notification._id} to={notificationLink} onClick={() => !notification.isRead && markAsRead(notification._id)}>
                                    {NotificationContent}
                                </Link>
                            ) : (
                                <div key={notification._id}>
                                    {NotificationContent}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}

export default Notifications;

