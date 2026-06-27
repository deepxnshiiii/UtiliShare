import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { toast } from "react-toastify";
import { FaMapMarkerAlt, FaCalendar, FaClock, FaStar, FaMapPin } from "react-icons/fa";
function ResourceDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [resource, setResource] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [booking, setBooking] = useState({
        startDate: "",
        endDate: "",
        message: "",
    });

    useEffect(() => {
        loadResource();
    }, [id]);

    async function loadResource() {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/resources/${id}`);
            setResource(res.data.data);
        } catch (error) {
            toast.error("Resource not found");
            navigate("/resources");
        } finally {
            setIsLoading(false);
        }
    }

    async function submitBooking(e) {
        e.preventDefault();

        if (!user) {
            toast.error("Please login to book resources");
            navigate("/login");
            return;
        }

        // Pre-submit validations with clear messages
        const minTrust = resource.requirements?.minTrustScore || 0;
        if (user.trustScore < minTrust) {
            toast.error(
                `❌ Trust score too low! This resource requires a minimum trust score of ${minTrust}. Your current score is ${user.trustScore}. Complete more successful transactions to increase your score.`,
                { autoClose: 6000 }
            );
            return;
        }

        if (!booking.startDate || !booking.endDate) {
            toast.error("Please select both start and end dates.");
            return;
        }

        if (new Date(booking.startDate) >= new Date(booking.endDate)) {
            toast.error("End date must be after start date.");
            return;
        }

        if (new Date(booking.startDate) < new Date()) {
            toast.error("Start date cannot be in the past.");
            return;
        }

        try {
            const token = localStorage.getItem("token");
            await axios.post(
                `${import.meta.env.VITE_API_URL}/api/bookings`,
                {
                    resourceId: id,
                    startDate: booking.startDate,
                    endDate: booking.endDate,
                    purpose: booking.message,
                },
                { headers: { Authorization: `Bearer ${token}` } },
            );

            toast.success("Booking request sent successfully!");
            window.dispatchEvent(new Event('notificationUpdate'));
            navigate("/bookings");
        } catch (error) {
            const msg = error.response?.data?.message || "Booking failed";
            toast.error(`❌ ${msg}`, { autoClose: 6000 });
        }
    }

    if (isLoading) return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
            <p className="text-xl text-slate-600 dark:text-slate-300">Loading...</p>
        </div>
    );
    
    if (!resource) return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
            <p className="text-xl text-slate-600 dark:text-slate-300">Resource not found</p>
        </div>
    );

    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column - Images */}
                    <div className="space-y-4">
                        <div className="rounded-2xl overflow-hidden shadow-lg h-96 bg-slate-200 dark:bg-slate-700">
                            {resource.images && resource.images.length > 0 ? (
                                <img
                                    src={resource.images[0]}
                                    alt={resource.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-500 dark:text-slate-400 text-lg font-semibold">
                                    No Image Available
                                </div>
                            )}
                        </div>
                        {resource.images && resource.images.length > 1 && (
                            <div className="grid grid-cols-4 gap-2">
                                {resource.images.slice(1, 5).map((img, idx) => (
                                    <div key={idx} className="rounded-lg overflow-hidden h-24 bg-slate-200 dark:bg-slate-700">
                                        <img
                                            src={img}
                                            alt={`${resource.title} ${idx + 2}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right Column - Details */}
                    <div className="space-y-6">
                        {/* Header */}
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">{resource.title}</h1>
                                    <span className="inline-block px-4 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-sm font-semibold">
                                        {resource.category}
                                    </span>
                                </div>
                                <div className="text-right">
                                    <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                                        ₹{resource.pricing?.rentalFee || 0}
                                    </div>
                                    <div className="text-sm text-slate-600 dark:text-slate-400">
                                        /{resource.pricing?.feeType || 'day'}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                    <FaMapPin className="text-red-500" />
                                    <div>
                                        <div className="font-semibold">Pickup Location</div>
                                        <div className="text-sm">
                                            {resource.location?.formattedAddress || 
                                             `${resource.location?.city || 'N/A'}, ${resource.location?.state || 'N/A'}`}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                    <FaStar className="text-yellow-500" />
                                    <span>
                                        Trust Score Required: {resource.requirements?.minTrustScore || 30}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                    <FaClock className="text-primary-500" />
                                    <span>
                                        Security Deposit: ₹{resource.pricing?.depositAmount || 0}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-3">Description</h3>
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{resource.description}</p>
                        </div>

                        {/* Booking Form */}
                        {!user ? (
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-300 dark:border-yellow-700 p-6 rounded-2xl text-center">
                                <p className="text-yellow-800 dark:text-yellow-300 font-semibold">
                                    Please login to book this resource
                                </p>
                            </div>
                        ) : user._id?.toString() === resource.owner?._id?.toString() ? (
                            <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-300 dark:border-blue-700 p-6 rounded-2xl text-center">
                                <p className="text-blue-800 dark:text-blue-300 font-semibold">
                                    This is your resource
                                </p>
                            </div>
                        ) : !resource.isActive ? (
                            <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-700 p-6 rounded-2xl text-center">
                                <p className="text-red-800 dark:text-red-300 font-semibold">
                                    This resource is currently unavailable
                                </p>
                            </div>
                        ) : (
                            <div className="bg-gradient-to-br from-primary-50 to-teal-50 dark:from-slate-800 dark:to-slate-700 p-6 rounded-2xl shadow-md border-2 border-primary-200 dark:border-primary-700">
                                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                                    <FaCalendar className="text-primary-600" />
                                    Request Booking
                                </h3>
                                {user && user.trustScore < (resource.requirements?.minTrustScore || 0) && (
                                    <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg">
                                        <p className="text-red-700 dark:text-red-400 font-semibold text-sm">
                                            ⚠️ Your trust score ({user.trustScore}) is below the required minimum ({resource.requirements?.minTrustScore}). You cannot book this resource until your score improves.
                                        </p>
                                    </div>
                                )}
                                <form onSubmit={submitBooking} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                                Start Date
                                            </label>
                                            <input
                                                type="datetime-local"
                                                value={booking.startDate}
                                                onChange={(e) =>
                                                    setBooking({
                                                        ...booking,
                                                        startDate: e.target.value,
                                                    })
                                                }
                                                required
                                                className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                                End Date
                                            </label>
                                            <input
                                                type="datetime-local"
                                                value={booking.endDate}
                                                onChange={(e) =>
                                                    setBooking({
                                                        ...booking,
                                                        endDate: e.target.value,
                                                    })
                                                }
                                                required
                                                className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                            Purpose *
                                        </label>
                                        <textarea
                                            value={booking.message}
                                            onChange={(e) =>
                                                setBooking({
                                                    ...booking,
                                                    message: e.target.value,
                                                })
                                            }
                                            required
                                            placeholder="Why do you need this resource?"
                                            rows="3"
                                            className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-lg hover:from-primary-600 hover:to-primary-700 hover:shadow-lg transition-all"
                                    >
                                        Request Booking
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* Owner Info */}
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">Owner Information</h3>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                    {resource.owner?.name?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                        {resource.owner?.name}
                                    </p>
                                    <div className="flex items-center gap-2 text-sm">
                                        <FaStar className="text-yellow-500" />
                                        <span className="text-slate-600 dark:text-slate-400">
                                            Trust Score: {resource.owner?.trustScore || 50}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ResourceDetail;

