import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaCalendar, FaClock, FaQrcode } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { bookingsAPI, damageReportsAPI } from "../services/api";

function Bookings() {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const [bookings, setBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState("all");
    
    // Get initial view from query parameter, default to "borrowed"
    const initialView = searchParams.get("view") === "owned" ? "owned" : "borrowed";
    const [viewType, setViewType] = useState(initialView);

    // Modal states
    const [showDamageModal, setShowDamageModal] = useState(false);
    const [showExtensionModal, setShowExtensionModal] = useState(false);
    const [showEarlyReturnModal, setShowEarlyReturnModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);

    // Form states
    const [damageForm, setDamageForm] = useState({
        description: "",
        severity: "minor",
    });
    const [extensionForm, setExtensionForm] = useState({
        days: 1,
        reason: "",
    });
    const [earlyReturnMessage, setEarlyReturnMessage] = useState("");

    useEffect(() => {
        loadBookings();
    }, [viewType]);

    async function loadBookings() {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                toast.error("Please login to view bookings");
                setIsLoading(false);
                return;
            }

            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/bookings/my?type=${viewType}`,
                { headers: { Authorization: `Bearer ${token}` } },
            );
            setBookings(res.data.data || []);
        } catch (error) {
            console.error("Error fetching bookings:", error);
            if (error.response?.status === 401) {
                toast.error("Session expired. Please login again.");
            } else {
                // Don't show error toast if it's just empty bookings
                setBookings([]);
            }
        } finally {
            setIsLoading(false);
        }
    }

    async function performAction(bookingId, action) {
        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `${import.meta.env.VITE_API_URL}/api/bookings/${bookingId}/${action}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } },
            );
            toast.success(`Booking ${action} successfully!`);
            loadBookings();
            // Trigger notification count update in navbar
            window.dispatchEvent(new Event('notificationUpdate'));
            // Trigger wallet update for actions that involve money
            if (['start', 'complete'].includes(action)) {
                window.dispatchEvent(new Event('walletUpdate'));
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || `Failed to ${action} booking`,
            );
        }
    }

    // Handle damage report submission
    async function handleDamageReport() {
        try {
            await damageReportsAPI.create({
                bookingId: selectedBooking._id,
                description: damageForm.description,
                severity: damageForm.severity,
            });
            // Complete the booking after filing damage report
            await performAction(selectedBooking._id, "complete");
            setShowDamageModal(false);
            setDamageForm({ description: "", severity: "minor" });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to file damage report");
        }
    }

    // Handle extension request
    async function handleExtensionRequest() {
        if (!extensionForm.reason.trim()) {
            toast.error("Please provide a reason for the extension.");
            return;
        }
        if (!extensionForm.days || extensionForm.days < 1) {
            toast.error("Please enter a valid number of days.");
            return;
        }
        try {
            await bookingsAPI.requestExtension(selectedBooking._id, {
                days: parseInt(extensionForm.days),
                reason: extensionForm.reason.trim(),
            });
            toast.success("Extension request sent successfully!");
            setShowExtensionModal(false);
            setExtensionForm({ days: 1, reason: "" });
            loadBookings();
            window.dispatchEvent(new Event('notificationUpdate'));
        } catch (error) {
            toast.error(`❌ ${error.response?.data?.message || "Failed to request extension"}`);
        }
    }

    // Handle extension response (owner approves/rejects)
    async function handleExtensionResponse(bookingId, approve) {
        try {
            await bookingsAPI.respondToExtension(bookingId, approve);
            toast.success(approve ? "Extension approved!" : "Extension rejected.");
            loadBookings();
            window.dispatchEvent(new Event('notificationUpdate'));
        } catch (error) {
            toast.error(`❌ ${error.response?.data?.message || "Failed to respond to extension request"}`);
        }
    }

    // Handle early return notification
    async function handleEarlyReturn() {
        try {
            await bookingsAPI.notifyEarlyReturn(selectedBooking._id, earlyReturnMessage);
            setShowEarlyReturnModal(false);
            setEarlyReturnMessage("");
            window.dispatchEvent(new Event('notificationUpdate'));
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send early return notification");
        }
    }

    function getStatusClass(status) {
        const statusClasses = {
            pending: "status-pending",
            accepted: "status-accepted",
            active: "status-active",
            completed: "status-completed",
            cancelled: "status-cancelled",
            rejected: "status-rejected",
            expired: "status-expired",
        };
        return statusClasses[status] || "status-pending";
    }

    const displayBookings =
        activeFilter === "all"
            ? bookings
            : bookings.filter((b) => b.status === activeFilter);

    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold mb-6 text-slate-900 dark:text-slate-100">Bookings</h1>

                {/* View Type Tabs */}
                <div className="flex gap-4 mb-6 border-b-2 border-slate-200 dark:border-slate-700">
                    <button
                        className={`px-6 py-3 font-bold transition-all ${viewType === "borrowed" ? 'border-b-4 border-primary-500 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:text-primary-500'}`}
                        onClick={() => { setViewType("borrowed"); setActiveFilter("all"); }}
                    >
                        My Bookings
                    </button>
                    <button
                        className={`px-6 py-3 font-bold transition-all ${viewType === "owned" ? 'border-b-4 border-primary-500 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:text-primary-500'}`}
                        onClick={() => { setViewType("owned"); setActiveFilter("all"); }}
                    >
                        Requests Received
                    </button>
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-3 mb-8">
                    <button
                        className={`px-6 py-3 font-bold rounded-lg transition-all ${activeFilter === "all" ? 'bg-primary-500 text-white' : 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 hover:border-primary-500 text-slate-600 dark:text-slate-300'}`}
                        onClick={() => setActiveFilter("all")}
                    >
                        All ({bookings.length})
                    </button>
                    <button
                        className={`px-6 py-3 font-bold rounded-lg transition-all ${activeFilter === "pending" ? 'bg-primary-500 text-white' : 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 hover:border-primary-500 text-slate-600 dark:text-slate-300'}`}
                        onClick={() => setActiveFilter("pending")}
                    >
                        Pending ({bookings.filter((b) => b.status === "pending").length})
                    </button>
                    <button
                        className={`px-6 py-3 font-bold rounded-lg transition-all ${activeFilter === "active" ? 'bg-primary-500 text-white' : 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 hover:border-primary-500 text-slate-600 dark:text-slate-300'}`}
                        onClick={() => setActiveFilter("active")}
                    >
                        Active ({bookings.filter((b) => b.status === "active").length})
                    </button>
                    <button
                        className={`px-6 py-3 font-bold rounded-lg transition-all ${activeFilter === "completed" ? 'bg-primary-500 text-white' : 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 hover:border-primary-500 text-slate-600 dark:text-slate-300'}`}
                        onClick={() => setActiveFilter("completed")}
                    >
                        Completed ({bookings.filter((b) => b.status === "completed").length})
                    </button>
                </div>

                {/* Bookings List */}
                {isLoading ? (
                    <p className="text-center text-lg text-slate-600 dark:text-slate-300">Loading bookings...</p>
                ) : displayBookings.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-xl mb-6 text-slate-900 dark:text-slate-100">No bookings found</p>
                        <Link
                            to="/resources"
                            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-lg hover:from-primary-600 hover:to-primary-700 hover:shadow-lg transition-all"
                        >
                            Browse Resources
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6 text-slate-900 dark:text-slate-100">
                        {displayBookings.map((booking) => (
                            <div key={booking._id} className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all text-slate-900 dark:text-slate-100">
                                <div className="flex flex-wrap justify-between items-start gap-4 mb-4 pb-4 border-b border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100">
                                    <div>
                                        <h3 className="text-2xl font-bold mb-2 text-slate-900 dark:text-slate-100" >
                                            {booking.resource?.title || "Resource"}
                                        </h3>
                                        <p >
                                            {booking.borrower._id?.toString() === user?._id?.toString() ? "Borrowing from" : "Lending to"}{" "}
                                            <strong>{booking.borrower._id?.toString() === user?._id?.toString() ? booking.owner?.name : booking.borrower?.name}</strong>
                                        </p>
                                    </div>
                                    <span className={`px-4 py-2 rounded-full text-sm font-bold ${getStatusClass(booking.status)}`}>
                                        {booking.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-slate-900 dark:text-slate-100">
                                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg text-slate-900 dark:text-slate-100">
                                        <FaCalendar className="text-primary-500 text-xl" />
                                        <span >
                                            {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg text-slate-900 dark:text-slate-100">
                                        <FaClock className="text-primary-500 text-xl" />
                                        <span >
                                            {new Date(booking.startDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg text-slate-900 dark:text-slate-100">
                                    <div>
                                        <span className="block text-sm mb-1 text-slate-900 dark:text-slate-100" >Rental Fee:</span>
                                        <strong className="text-xl text-slate-900 dark:text-slate-100" >₹{booking.rentalFee?.amount || 0}</strong>
                                    </div>
                                    <div>
                                        <span className="block text-sm mb-1 text-slate-900 dark:text-slate-100" >Deposit:</span>
                                        <strong className="text-xl text-slate-900 dark:text-slate-100" >₹{booking.deposit?.amount || 0}</strong>
                                    </div>
                                </div>

                                {booking.accessPass?.accessCode && (
                                    <div className="flex items-center gap-3 p-4 bg-primary-50 dark:bg-slate-700 border-2 border-primary-200 dark:border-primary-500 rounded-lg mb-4">
                                        <FaQrcode className="text-primary-500 dark:text-primary-400 text-2xl" />
                                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                                            Access Code: <strong className="text-primary-600 dark:text-white text-xl">{booking.accessPass.accessCode}</strong>
                                        </span>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex flex-wrap gap-3 text-slate-900 dark:text-slate-100">
                                    {/* Owner actions */}
                                    {booking.owner._id?.toString() === user?._id?.toString() && (
                                        <>
                                            {booking.status === "pending" && (
                                                <>
                                                    <button
                                                        className="px-6 py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-all"
                                                        onClick={() => performAction(booking._id, "accept")}
                                                    >
                                                        Accept
                                                    </button>
                                                    <button
                                                        className="px-6 py-2 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 transition-all"
                                                        onClick={() => performAction(booking._id, "reject")}
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {booking.status === "accepted" && (
                                                <div className="w-full p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg">
                                                    <p className="text-sm text-blue-700 dark:text-blue-300">
                                                        ⏳ Waiting for borrower to start the booking...
                                                    </p>
                                                </div>
                                            )}
                                            {booking.status === "active" && (
                                                <>
                                                    <button
                                                        className="px-6 py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-all shadow-lg"
                                                        onClick={() => performAction(booking._id, "complete")}
                                                    >
                                                        ✅ Mark Complete
                                                    </button>
                                                    <button
                                                        className="px-6 py-2 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition-all"
                                                        onClick={() => {
                                                            setSelectedBooking(booking);
                                                            setShowDamageModal(true);
                                                        }}
                                                    >
                                                        ⚠️ Report Damage
                                                    </button>
                                                    {booking.extensionRequest?.isRequested && booking.extensionRequest.status === "pending" && (
                                                        <div className="flex gap-2 w-full">
                                                            <div className="flex-1 p-3 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-lg">
                                                                <p className="text-sm text-amber-700 dark:text-amber-300">
                                                                    📅 Extension requested: {booking.extensionRequest.requestedDays} days
                                                                </p>
                                                            </div>
                                                            <button
                                                                className="px-4 py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600"
                                                                onClick={() => handleExtensionResponse(booking._id, true)}
                                                            >
                                                                Approve
                                                            </button>
                                                            <button
                                                                className="px-4 py-2 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600"
                                                                onClick={() => handleExtensionResponse(booking._id, false)}
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </>
                                    )}
                                    
                                    {/* Borrower actions */}
                                    {booking.borrower._id?.toString() === user?._id?.toString() && (
                                        <>
                                            {booking.status === "accepted" && (
                                                <button
                                                    className="px-6 py-2 bg-primary-500 text-white font-bold rounded-lg hover:bg-primary-600 transition-all"
                                                    onClick={() => performAction(booking._id, "start")}
                                                >
                                                    Start Booking
                                                </button>
                                            )}
                                            {booking.status === "active" && (
                                                <>
                                                    <button
                                                        className="px-6 py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-all shadow-lg"
                                                        onClick={() => performAction(booking._id, "complete")}
                                                    >
                                                        ✅ Mark Complete
                                                    </button>
                                                    <button
                                                        className="px-6 py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition-all"
                                                        onClick={() => {
                                                            setSelectedBooking(booking);
                                                            setShowExtensionModal(true);
                                                        }}
                                                    >
                                                        📅 Request Extension
                                                    </button>
                                                    <button
                                                        className="px-6 py-2 bg-purple-500 text-white font-bold rounded-lg hover:bg-purple-600 transition-all"
                                                        onClick={() => {
                                                            setSelectedBooking(booking);
                                                            setShowEarlyReturnModal(true);
                                                        }}
                                                    >
                                                        ⏰ Notify Early Return
                                                    </button>
                                                    {booking.extensionRequest?.status === "pending" && (
                                                        <div className="w-full p-3 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-lg">
                                                            <p className="text-sm text-amber-700 dark:text-amber-300">
                                                                ⏳ Extension request pending approval...
                                                            </p>
                                                        </div>
                                                    )}
                                                    {booking.extensionRequest?.status === "approved" && (
                                                        <div className="w-full p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded-lg">
                                                            <p className="text-sm text-green-700 dark:text-green-300">
                                                                ✅ Extension approved! New end date updated.
                                                            </p>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                            {["pending", "accepted"].includes(booking.status) && (
                                                <button
                                                    className="px-6 py-2 border-2 border-slate-400 text-slate-600 dark:text-slate-300 font-bold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                                                    onClick={() => performAction(booking._id, "cancel")}
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Damage Report Modal */}
            {showDamageModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Report Damage</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Severity</label>
                                <select
                                    className="w-full p-3 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    value={damageForm.severity}
                                    onChange={(e) => setDamageForm({ ...damageForm, severity: e.target.value })}
                                >
                                    <option value="minor">Minor</option>
                                    <option value="moderate">Moderate</option>
                                    <option value="major">Major</option>
                                    <option value="total">Total Loss</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Description</label>
                                <textarea
                                    className="w-full p-3 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    rows="4"
                                    placeholder="Describe the damage..."
                                    value={damageForm.description}
                                    onChange={(e) => setDamageForm({ ...damageForm, description: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    className="flex-1 px-6 py-2 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600"
                                    onClick={handleDamageReport}
                                >
                                    Submit Report
                                </button>
                                <button
                                    className="flex-1 px-6 py-2 border-2 border-slate-400 text-slate-600 dark:text-slate-300 font-bold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                                    onClick={() => {
                                        setShowDamageModal(false);
                                        setDamageForm({ description: "", severity: "minor" });
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Extension Request Modal */}
            {showExtensionModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Request Extension</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Number of Days</label>
                                <input
                                    type="number"
                                    className="w-full p-3 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    min="1"
                                    max="30"
                                    value={extensionForm.days}
                                    onChange={(e) => setExtensionForm({ ...extensionForm, days: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Reason</label>
                                <textarea
                                    className="w-full p-3 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    rows="4"
                                    placeholder="Why do you need an extension?"
                                    value={extensionForm.reason}
                                    onChange={(e) => setExtensionForm({ ...extensionForm, reason: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    className="flex-1 px-6 py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600"
                                    onClick={handleExtensionRequest}
                                >
                                    Send Request
                                </button>
                                <button
                                    className="flex-1 px-6 py-2 border-2 border-slate-400 text-slate-600 dark:text-slate-300 font-bold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                                    onClick={() => {
                                        setShowExtensionModal(false);
                                        setExtensionForm({ days: 1, reason: "" });
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Early Return Modal */}
            {showEarlyReturnModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Notify Early Return</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Message (Optional)</label>
                                <textarea
                                    className="w-full p-3 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    rows="4"
                                    placeholder="Let the owner know when you can return..."
                                    value={earlyReturnMessage}
                                    onChange={(e) => setEarlyReturnMessage(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    className="flex-1 px-6 py-2 bg-purple-500 text-white font-bold rounded-lg hover:bg-purple-600"
                                    onClick={handleEarlyReturn}
                                >
                                    Notify Owner
                                </button>
                                <button
                                    className="flex-1 px-6 py-2 border-2 border-slate-400 text-slate-600 dark:text-slate-300 font-bold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
                                    onClick={() => {
                                        setShowEarlyReturnModal(false);
                                        setEarlyReturnMessage("");
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Bookings;

