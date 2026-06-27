import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { FaExclamationTriangle, FaBell, FaTimes, FaPlus, FaCheck, FaHandsHelping } from "react-icons/fa";
import api from "../services/api";
import { toast } from "react-toastify";

const RESOURCE_TYPES = ["wheelchair", "power_backup", "medical_equipment", "oxygen_cylinder", "first_aid", "tools", "other"];
const URGENCY_LEVELS = ["critical", "high", "medium"];

function Emergency() {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [emergencies, setEmergencies] = useState([]);
    const [myEmergencies, setMyEmergencies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(() => {
        const params = new URLSearchParams(location.search);
        return params.get("tab") || "browse";
    });
    const [userLocation, setUserLocation] = useState(null);
    const [locationStatus, setLocationStatus] = useState("pending"); // pending | granted | denied

    // Help offer modal
    const [showHelpModal, setShowHelpModal] = useState(false);
    const [selectedEmergency, setSelectedEmergency] = useState(null);
    const [helpMessage, setHelpMessage] = useState("");
    const [eta, setEta] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Create emergency form
    const [form, setForm] = useState({
        resourceType: "tools",
        urgencyLevel: "high",
        description: "",
        address: "",
        phone: "",
        estimatedHours: 24,
    });

    useEffect(() => {
        getUserLocation();
        if (isAuthenticated) loadMyEmergencies();
    }, [isAuthenticated]);

    function getUserLocation() {
        if (!navigator.geolocation) {
            setLocationStatus("denied");
            loadEmergencies(null);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setUserLocation(coords);
                setLocationStatus("granted");
                loadEmergencies(coords);
            },
            () => {
                setLocationStatus("denied");
                loadEmergencies(null);
            }
        );
    }

    async function loadEmergencies(coords) {
        try {
            const params = coords ? `?lat=${coords.lat}&lng=${coords.lng}` : "";
            const { data } = await api.get(`/emergency${params}`);
            setEmergencies(data.data);
        } catch {
            toast.error("Failed to load emergencies");
        } finally {
            setLoading(false);
        }
    }

    async function loadMyEmergencies() {
        try {
            const { data } = await api.get("/emergency/my");
            setMyEmergencies(data.data);
        } catch {
            // silently ignore - non-critical
        }
    }

    async function handleCreateEmergency(e) {
        e.preventDefault();
        if (!isAuthenticated) { navigate("/login"); return; }
        setSubmitting(true);
        try {
            await api.post("/emergency", {
                ...form,
                lat: userLocation?.lat || 0,
                lng: userLocation?.lng || 0,
            });
            toast.success("Emergency request created! Help is on the way.");
            setForm({ resourceType: "tools", urgencyLevel: "high", description: "", address: "", phone: "", estimatedHours: 24 });
            setActiveTab("mine");
            loadEmergencies(userLocation);
            loadMyEmergencies();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to create emergency request");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleSubmitHelp() {
        if (!helpMessage.trim()) { toast.error("Please describe what you can offer"); return; }
        setSubmitting(true);
        try {
            await api.post(`/emergency/${selectedEmergency._id}/respond`, {
                message: helpMessage,
                eta: parseInt(eta) || 0,
            });
            toast.success("Help offer submitted! The requester will be notified.");
            setShowHelpModal(false);
            setHelpMessage("");
            setEta("");
            loadEmergencies(userLocation);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to submit help offer");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleAcceptResponse(emergencyId, responseId) {
        try {
            await api.put(`/emergency/${emergencyId}/accept/${responseId}`);
            toast.success("Response accepted! The helper has been notified.");
            loadMyEmergencies();
            loadEmergencies(userLocation);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to accept response");
        }
    }

    async function handleResolve(emergencyId) {
        try {
            await api.put(`/emergency/${emergencyId}/resolve`);
            toast.success("Emergency marked as resolved.");
            loadMyEmergencies();
            loadEmergencies(userLocation);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to resolve");
        }
    }

    async function handleConfirmHelp(emergencyId) {
        try {
            await api.put(`/emergency/${emergencyId}/confirm-help`);
            toast.success("Help confirmed! Helper's trust score increased by 5 🌟");
            loadMyEmergencies();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to confirm help");
        }
    }

    const priorityColors = {
        critical: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
        high: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
        medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    };

    const statusColors = {
        open: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
        responding: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
        fulfilled: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    };

    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold mb-3 flex items-center justify-center gap-3">
                        <FaExclamationTriangle className="text-red-500" /> Emergency Resources
                    </h1>
                    <p className="text-lg text-slate-600 dark:text-slate-300">Quick access to urgent community resource needs</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-white/80 dark:bg-slate-800/50 p-5 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center">
                        <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">{emergencies.filter(e => e.status === "open").length}</p>
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">Open Requests</p>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-800/50 p-5 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center">
                        <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{emergencies.filter(e => e.status === "responding").length}</p>
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">Being Helped</p>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-800/50 p-5 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center">
                        <p className="text-3xl font-bold text-green-600 dark:text-green-400">{emergencies.reduce((sum, e) => sum + e.responses.length, 0)}</p>
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">Help Offers</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    {["browse", ...(isAuthenticated ? ["mine", "create"] : [])].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-2 rounded-lg font-semibold capitalize transition-all ${activeTab === tab ? "bg-primary-600 text-white shadow-md" : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"}`}
                        >
                            {tab === "browse" && "Browse Emergencies"}
                            {tab === "mine" && "My Requests"}
                            {tab === "create" && <span className="flex items-center gap-2"><FaPlus /> Create Request</span>}
                        </button>
                    ))}
                    {!isAuthenticated && (
                        <button onClick={() => navigate("/login")} className="px-5 py-2 rounded-lg font-semibold bg-primary-600 text-white flex items-center gap-2">
                            <FaPlus /> Create Request
                        </button>
                    )}
                </div>

                {/* Browse Tab */}
                {activeTab === "browse" && (
                    <div className="space-y-4">
                        {locationStatus === "denied" && (
                            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-xl text-sm text-yellow-700 dark:text-yellow-300">
                                📍 Location access denied — showing latest first. Allow location for nearest-first sorting.
                            </div>
                        )}
                        {locationStatus === "granted" && (
                            <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-xl text-sm text-green-700 dark:text-green-300">
                                📍 Showing emergencies nearest to your location first
                            </div>
                        )}
                        {loading ? (
                            <p className="text-center py-10 text-slate-500">Loading emergencies...</p>
                        ) : emergencies.length === 0 ? (
                            <div className="text-center py-16 bg-white/80 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                                <FaExclamationTriangle className="text-5xl text-slate-300 mx-auto mb-4" />
                                <p className="text-slate-500">No active emergencies right now</p>
                            </div>
                        ) : (
                            emergencies.map(emergency => (
                                <div key={emergency._id} className="bg-white/80 dark:bg-slate-800/50 p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${priorityColors[emergency.urgencyLevel]}`}>
                                            {emergency.urgencyLevel?.toUpperCase()} PRIORITY
                                        </span>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColors[emergency.status]}`}>
                                            {emergency.status?.toUpperCase()}
                                        </span>
                                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                            {emergency.resourceType?.replace("_", " ").toUpperCase()}
                                        </span>
                                    </div>
                                    <p className="text-lg font-semibold mb-2">{emergency.description}</p>
                                    <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400 mb-4">
                                        <span>📍 {emergency.location?.address}</span>
                                        <span>👤 {emergency.requester?.name}</span>
                                        <span>⏱ {emergency.duration?.estimatedHours}h needed</span>
                                        <span>💬 {emergency.responses?.length} offer(s)</span>
                                        {emergency.distanceKm != null && (
                                            <span className="font-semibold text-primary-600 dark:text-primary-400">
                                                🗺 {emergency.distanceKm < 1 ? `${Math.round(emergency.distanceKm * 1000)}m` : `${emergency.distanceKm.toFixed(1)}km`} away
                                            </span>
                                        )}
                                    </div>
                                    {user?._id !== emergency.requester?._id && emergency.status !== "fulfilled" && (
                                        <button
                                            onClick={() => { setSelectedEmergency(emergency); setShowHelpModal(true); }}
                                            className="px-5 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all flex items-center gap-2"
                                        >
                                            <FaHandsHelping /> Offer Help
                                        </button>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* My Requests Tab */}
                {activeTab === "mine" && (
                    <div className="space-y-6">
                        {myEmergencies.length === 0 ? (
                            <div className="text-center py-16 bg-white/80 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                                <p className="text-slate-500">You haven't created any emergency requests</p>
                            </div>
                        ) : (
                            myEmergencies.map(emergency => (
                                <div key={emergency._id} className="bg-white/80 dark:bg-slate-800/50 p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${priorityColors[emergency.urgencyLevel]}`}>
                                            {emergency.urgencyLevel?.toUpperCase()}
                                        </span>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColors[emergency.status] || "bg-gray-100 text-gray-700"}`}>
                                            {emergency.status?.toUpperCase()}
                                        </span>
                                    </div>
                                    <p className="font-semibold text-lg mb-1">{emergency.description}</p>
                                    <p className="text-sm text-slate-500 mb-4">📍 {emergency.location?.address}</p>

                                    {/* Responses */}
                                    {emergency.responses?.length > 0 && (
                                        <div className="mt-4">
                                            <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-3">
                                                Help Offers ({emergency.responses.length})
                                            </h4>
                                            <div className="space-y-3">
                                                {emergency.responses.map(response => (
                                                    <div key={response._id} className={`p-4 rounded-xl border ${response.isAccepted ? "border-green-400 bg-green-50 dark:bg-green-900/20" : "border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50"}`}>
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <p className="font-semibold">{response.provider?.name}</p>
                                                                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{response.message}</p>
                                                                {response.eta > 0 && <p className="text-xs text-slate-500 mt-1">ETA: {response.eta} minutes</p>}
                                                            </div>
                                                            {!emergency.isClosed && !response.isAccepted && (
                                                                <button
                                                                    onClick={() => handleAcceptResponse(emergency._id, response._id)}
                                                                    className="px-4 py-2 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700 transition-all flex items-center gap-2 ml-4"
                                                                >
                                                                    <FaCheck /> Accept
                                                                </button>
                                                            )}
                                                            {response.isAccepted && (
                                                                <span className="px-3 py-1 bg-green-600 text-white text-xs font-bold rounded-full ml-4">✓ Accepted</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {!emergency.isClosed && (
                                        <button
                                            onClick={() => handleResolve(emergency._id)}
                                            className="mt-4 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-sm rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                                        >
                                            Mark as Resolved
                                        </button>
                                    )}
                                    {emergency.acceptedResponse?.provider && !emergency.helpConfirmed && (
                                        <button
                                            onClick={() => handleConfirmHelp(emergency._id)}
                                            className="mt-4 ml-3 px-4 py-2 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700 transition-all flex items-center gap-2 inline-flex"
                                        >
                                            <FaCheck /> Confirm Help Received (+5 Trust to Helper)
                                        </button>
                                    )}
                                    {emergency.helpConfirmed && (
                                        <p className="mt-4 text-sm text-green-600 dark:text-green-400 font-semibold">✅ Help confirmed — helper rewarded</p>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Create Tab */}
                {activeTab === "create" && (
                    <div className="bg-white/80 dark:bg-slate-800/50 p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                        <h2 className="text-2xl font-bold mb-6">Create Emergency Request</h2>
                        <form onSubmit={handleCreateEmergency} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold mb-2">Resource Type</label>
                                    <select
                                        value={form.resourceType}
                                        onChange={e => setForm({ ...form, resourceType: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500"
                                    >
                                        {RESOURCE_TYPES.map(t => (
                                            <option key={t} value={t}>{t.replace("_", " ").toUpperCase()}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2">Urgency Level</label>
                                    <select
                                        value={form.urgencyLevel}
                                        onChange={e => setForm({ ...form, urgencyLevel: e.target.value })}
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500"
                                    >
                                        {URGENCY_LEVELS.map(l => (
                                            <option key={l} value={l}>{l.toUpperCase()}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2">Description *</label>
                                <textarea
                                    value={form.description}
                                    onChange={e => setForm({ ...form, description: e.target.value })}
                                    required
                                    rows="3"
                                    placeholder="Describe your emergency need in detail..."
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 resize-none"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold mb-2">Your Address *</label>
                                    <input
                                        type="text"
                                        value={form.address}
                                        onChange={e => setForm({ ...form, address: e.target.value })}
                                        required
                                        placeholder="Enter your location"
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-2">Contact Phone *</label>
                                    <input
                                        type="tel"
                                        value={form.phone}
                                        onChange={e => setForm({ ...form, phone: e.target.value })}
                                        required
                                        placeholder="Your phone number"
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2">Estimated Hours Needed</label>
                                <input
                                    type="number"
                                    value={form.estimatedHours}
                                    onChange={e => setForm({ ...form, estimatedHours: e.target.value })}
                                    min="1"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold rounded-lg hover:from-red-600 hover:to-red-700 transition-all disabled:opacity-50"
                            >
                                {submitting ? "Submitting..." : "🚨 Submit Emergency Request"}
                            </button>
                        </form>
                    </div>
                )}
            </div>

            {/* Help Offer Modal */}
            {showHelpModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">Offer Help</h3>
                            <button onClick={() => { setShowHelpModal(false); setHelpMessage(""); setEta(""); }}>
                                <FaTimes className="text-slate-400 hover:text-slate-600" />
                            </button>
                        </div>
                        <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                            <p className="font-semibold text-sm">{selectedEmergency?.description}</p>
                            <p className="text-xs text-slate-500 mt-1">📍 {selectedEmergency?.location?.address}</p>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold mb-2">What can you offer? *</label>
                                <textarea
                                    value={helpMessage}
                                    onChange={e => setHelpMessage(e.target.value)}
                                    placeholder="E.g., I have a generator available, I can provide transportation..."
                                    rows="3"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 resize-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2">ETA (minutes)</label>
                                <input
                                    type="number"
                                    value={eta}
                                    onChange={e => setEta(e.target.value)}
                                    placeholder="How soon can you arrive?"
                                    min="0"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => { setShowHelpModal(false); setHelpMessage(""); setEta(""); }}
                                    className="flex-1 px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmitHelp}
                                    disabled={submitting}
                                    className="flex-1 px-4 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all disabled:opacity-50"
                                >
                                    {submitting ? "Submitting..." : "Submit Offer"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Emergency;
