import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { toast } from "react-toastify";
import { FaTag, FaMapMarkerAlt, FaDollarSign, FaShieldAlt, FaInfoCircle } from "react-icons/fa";
function CreateResource() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "tools",
        rentalFee: "",
        feeType: "daily",
        depositAmount: "",
        estimatedValue: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        trustScoreRequired: "30",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const token = localStorage.getItem("token");
            const resourceData = {
                title: formData.title,
                description: formData.description,
                category: formData.category,
                pricing: {
                    rentalFee: parseFloat(formData.rentalFee) || 0,
                    feeType: formData.feeType,
                    depositAmount: parseFloat(formData.depositAmount) || 0,
                    estimatedValue: parseFloat(formData.estimatedValue) || 0,
                },
                location: {
                    coordinates: [0, 0], // Default coordinates
                    formattedAddress: formData.address,
                    city: formData.city,
                    state: formData.state,
                },
                requirements: {
                    minTrustScore: parseInt(formData.trustScoreRequired) || 30,
                },
            };

            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/resources`,
                resourceData,
                { headers: { Authorization: `Bearer ${token}` } },
            );

            toast.success("Resource created successfully!");
            navigate(`/resources/${res.data.data._id}`);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to create resource",
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen py-10 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
                        List Your Resource
                    </h1>
                    <p className="text-lg text-slate-600 dark:text-slate-400">
                        Share your resources with the community and earn money
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-6">
                            <FaInfoCircle className="text-primary-500 text-2xl" />
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                Basic Information
                            </h2>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    Resource Title *
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., Electric Drill, Parking Spot, Study Room"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    placeholder="Describe your resource, condition, and any special features..."
                                    rows="5"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none"
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    Category *
                                </label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                >
                                    <option value="tools">🔧 Tools</option>
                                    <option value="parking">🅿️ Parking</option>
                                    <option value="study-room">📚 Study Room</option>
                                    <option value="event-equipment">🎉 Event Equipment</option>
                                    <option value="vehicles">🚗 Vehicles</option>
                                    <option value="electronics">💻 Electronics</option>
                                    <option value="sports">⚽ Sports</option>
                                    <option value="other">📦 Other</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Pricing Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-6">
                            <FaDollarSign className="text-green-500 text-2xl" />
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                Pricing
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    Rental Fee (₹) *
                                </label>
                                <input
                                    type="number"
                                    name="rentalFee"
                                    value={formData.rentalFee}
                                    onChange={handleChange}
                                    required
                                    min="0"
                                    placeholder="100"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    Per *
                                </label>
                                <select
                                    name="feeType"
                                    value={formData.feeType}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                >
                                    <option value="free">Free</option>
                                    <option value="hourly">Hourly</option>
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    Security Deposit (₹) *
                                </label>
                                <input
                                    type="number"
                                    name="depositAmount"
                                    value={formData.depositAmount}
                                    onChange={handleChange}
                                    required
                                    min="0"
                                    placeholder="500"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    Estimated Value (₹) *
                                </label>
                                <input
                                    type="number"
                                    name="estimatedValue"
                                    value={formData.estimatedValue}
                                    onChange={handleChange}
                                    required
                                    min="0"
                                    placeholder="5000"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Location Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-6">
                            <FaMapMarkerAlt className="text-red-500 text-2xl" />
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                Location
                            </h2>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                    Address *
                                </label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    required
                                    placeholder="Street address"
                                    className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        City *
                                    </label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        required
                                        placeholder="City"
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        State *
                                    </label>
                                    <input
                                        type="text"
                                        name="state"
                                        value={formData.state}
                                        onChange={handleChange}
                                        required
                                        placeholder="State"
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        ZIP Code *
                                    </label>
                                    <input
                                        type="text"
                                        name="zipCode"
                                        value={formData.zipCode}
                                        onChange={handleChange}
                                        required
                                        placeholder="ZIP"
                                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Requirements Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-6">
                            <FaShieldAlt className="text-blue-500 text-2xl" />
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                Requirements
                            </h2>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                Minimum Trust Score Required
                            </label>
                            <input
                                type="number"
                                name="trustScoreRequired"
                                value={formData.trustScoreRequired}
                                onChange={handleChange}
                                min="0"
                                max="100"
                                placeholder="30"
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                            />
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                Borrowers need this trust score to book (0-100)
                            </p>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-4 px-6 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl hover:from-primary-700 hover:to-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                        {isSubmitting ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Creating Resource...
                            </span>
                        ) : (
                            "🚀 Create Resource"
                        )}
                    </button>

                    <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                        By creating a resource, you agree to our terms and conditions
                    </p>
                </form>
            </div>
        </div>
    );
}

export default CreateResource;

