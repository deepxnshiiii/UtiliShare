import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { toast } from "react-toastify";
import { FaUser, FaStar, FaTrophy, FaLeaf, FaWallet } from "react-icons/fa";
function Profile() {
    const { user, updateUser } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || "",
        phone: user?.phone || "",
        bio: user?.bio || "",
    });

    // Sync formData with user when user changes
    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                phone: user.phone || "",
                bio: user.bio || "",
            });
        }
    }, [user]);

    function handleInputChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    async function saveChanges(e) {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");
            const response = await axios.put(
                `${import.meta.env.VITE_API_URL}/api/auth/update`,
                formData,
                { headers: { Authorization: `Bearer ${token}` } },
            );

            // Update the user in context with the response data
            const updatedUser = response.data.data;
            updateUser(updatedUser);
            
            // Update formData with the new user data
            setFormData({
                name: updatedUser.name || "",
                phone: updatedUser.phone || "",
                bio: updatedUser.bio || "",
            });
            
            toast.success("Profile updated successfully!");
            setIsEditing(false);
        } catch (error) {
            toast.error(error.response?.data?.message || "Update failed");
        }
    }

    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold mb-8 text-slate-900 dark:text-slate-100">My Profile</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left - Profile Info */}
                    <div className="lg:col-span-2 bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                        <div className="text-center mb-8 pb-8 border-b border-slate-200 dark:border-slate-700">
                            <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-teal-500 rounded-full flex items-center justify-center text-white text-4xl font-bold mx-auto mb-4 shadow-lg">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <h2 className="text-3xl font-bold mb-2 text-slate-900 dark:text-slate-100">{user?.name}</h2>
                            <p className="text-lg mb-3 text-slate-600 dark:text-slate-400">{user?.email}</p>
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 rounded-full font-semibold">
                                <FaStar />
                                <span>Trust Score: {user?.trustScore || 500}</span>
                            </div>
                        </div>

                        {isEditing ? (
                            <form onSubmit={saveChanges} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                        
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-slate-900 dark:text-slate-100"

                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">Bio</label>
                                    <textarea
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleInputChange}
                                        rows="3"
                                        placeholder="Tell us about yourself..."
                                        className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all resize-none placeholder-slate-400 text-slate-900 dark:text-slate-100"

                                    ></textarea>
                                </div>

                                <div className="flex gap-4">
                                    <button
                                        type="submit"
                                        className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-lg hover:from-primary-600 hover:to-primary-700 hover:shadow-lg transition-all"
                                    >
                                        Save Changes
                                    </button>
                                    <button
                                        type="button"
                                        className="flex-1 px-6 py-3 border-2 border-primary-500 text-primary-500 font-bold rounded-lg hover:bg-primary-50 dark:hover:bg-slate-700 transition-all"
                                        onClick={() => setIsEditing(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                    <FaUser className="text-2xl text-primary-500 mt-1" />
                                    <div className="flex-1">
                                        <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">Phone</label>
                                        <p className="text-lg text-slate-700 dark:text-slate-300">{user?.phone || "Not provided"}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                    <FaUser className="text-2xl text-primary-500 mt-1" />
                                    <div className="flex-1">
                                        <label className="block text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">Bio</label>
                                        <p className="text-lg text-slate-700 dark:text-slate-300">{user?.bio || "No bio yet"}</p>
                                    </div>
                                </div>

                                <button
                                    className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-lg hover:shadow-lg transition-all"
                                    onClick={() => setIsEditing(true)}
                                >
                                    Edit Profile
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Right - Stats & Achievements */}
                    <div className="space-y-4">
                        <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 p-4 rounded-2xl shadow-md text-white text-center">
                            <FaTrophy className="text-4xl mx-auto mb-2" />
                            <h3 className="text-3xl font-bold mb-1">{user?.gamificationPoints || 0}</h3>
                            <p className="text-sm font-semibold">Reward Points</p>
                        </div>

                        <div className="bg-gradient-to-br from-green-400 to-green-600 p-4 rounded-2xl shadow-md text-white text-center">
                            <FaLeaf className="text-4xl mx-auto mb-2" />
                            <h3 className="text-3xl font-bold mb-1">
                                {user?.sustainabilityStats?.totalCO2Saved?.toFixed(1) || 0} kg
                            </h3>
                            <p className="text-sm font-semibold">CO₂ Saved</p>
                        </div>

                        <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-4 rounded-2xl shadow-md text-white text-center">
                            <FaWallet className="text-4xl mx-auto mb-2" />
                            <h3 className="text-3xl font-bold mb-1">₹{user?.walletBalance || 0}</h3>
                            <p className="text-sm font-semibold">Wallet Balance</p>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                            <h3 className="text-lg font-bold mb-3 text-slate-900 dark:text-slate-100">Achievements</h3>
                            <div className="space-y-2">
                                {user?.gamificationBadges?.length > 0 ? (
                                    user.gamificationBadges.map((badge, idx) => (
                                        <div key={idx} className="px-3 py-1.5 bg-gradient-to-r from-primary-500 to-teal-500 text-white rounded-lg text-sm font-semibold text-center">
                                            🏆 {badge}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-sm text-slate-600 dark:text-slate-300">
                                        Complete activities to earn badges!
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                            <h3 className="text-lg font-bold mb-3 text-slate-900 dark:text-slate-100">Account Roles</h3>
                            <div className="flex flex-wrap gap-2">
                                {user?.roles?.map((role, idx) => (
                                    <span key={idx} className="px-4 py-2 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-sm font-semibold">
                                        {role}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;

