import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { FaLeaf, FaRecycle, FaCar, FaTrophy } from "react-icons/fa";

function Impact() {
    const { user, isAuthenticated } = useAuth();
    const [impactData, setImpactData] = useState({
        co2Saved: 0,
        itemsShared: 0,
        moneySaved: 0,
        wasteReduced: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadImpactData();
    }, [user, isAuthenticated]);

    async function loadImpactData() {
        if (!isAuthenticated || !user) {
            // Show default/community data for non-logged-in users
            setImpactData({
                co2Saved: 245,
                itemsShared: 18,
                moneySaved: 1250,
                wasteReduced: 89,
            });
            setLoading(false);
            return;
        }

        try {
            const bookRes = await api.get("/bookings/my");

            const completedBookings =
                bookRes.data.data?.filter((b) => b.status === "completed") ||
                [];

            // Calculate impact based on completed bookings
            const co2Saved = completedBookings.length * 15; // ~15kg per booking
            const itemsShared = completedBookings.length;
            const moneySaved = completedBookings.reduce(
                (sum, b) => sum + (b.totalAmount || 50),
                0,
            );
            const wasteReduced = completedBookings.length * 5; // ~5kg per booking

            setImpactData({
                co2Saved,
                itemsShared,
                moneySaved,
                wasteReduced,
            });
        } catch (error) {
            setImpactData({ co2Saved: 0, itemsShared: 0, moneySaved: 0, wasteReduced: 0 });
        } finally {
            setLoading(false);
        }
    }

    const userName = isAuthenticated && user ? user.name : "Community";

    return (
        <div className="min-h-screen py-10 px-4 bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300 text-slate-900 dark:text-slate-100">
            <div className="max-w-6xl mx-auto">
                <div className="mb-12 text-center">
                    <h1 className="text-4xl font-extrabold mb-4 flex items-center justify-center gap-3">
                        <FaLeaf className="text-green-500" /> Environmental Impact
                    </h1>
                    <p className="text-lg">
                        {isAuthenticated
                            ? "Track your positive impact on the environment and community"
                            : "See the collective impact of our community"}
                    </p>
                </div>

                <div className="mb-12">
                    <h2 className="text-3xl font-bold text-center mb-8">
                        {isAuthenticated ? "Your" : "Community"} Impact This Year
                    </h2>
                    {loading ? (
                        <p className="text-center py-20">Loading impact data...</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-gradient-to-br from-green-500 to-teal-600 p-8 rounded-2xl shadow-xl text-white text-center">
                                <FaLeaf className="text-6xl mx-auto mb-4 opacity-90" />
                                <h3 className="text-5xl font-extrabold mb-2">{impactData.co2Saved} kg</h3>
                                <p className="text-lg font-medium opacity-90">CO₂ Emissions Saved</p>
                            </div>
                            <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-8 rounded-2xl shadow-xl text-white text-center">
                                <FaRecycle className="text-6xl mx-auto mb-4 opacity-90" />
                                <h3 className="text-5xl font-extrabold mb-2">{impactData.itemsShared}</h3>
                                <p className="text-lg font-medium opacity-90">Items Shared</p>
                            </div>
                            <div className="bg-gradient-to-br from-yellow-500 to-orange-600 p-8 rounded-2xl shadow-xl text-white text-center">
                                <FaTrophy className="text-6xl mx-auto mb-4 opacity-90" />
                                <h3 className="text-5xl font-extrabold mb-2">₹{impactData.moneySaved}</h3>
                                <p className="text-lg font-medium opacity-90">Money Saved</p>
                            </div>
                            <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-8 rounded-2xl shadow-xl text-white text-center">
                                <FaCar className="text-6xl mx-auto mb-4 opacity-90" />
                                <h3 className="text-5xl font-extrabold mb-2">{impactData.wasteReduced} kg</h3>
                                <p className="text-lg font-medium opacity-90">Waste Reduced</p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="mb-12">
                    <h2 className="text-3xl font-bold mb-8">Community Impact</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                            <h3 className="text-2xl font-bold mb-2">🌍 Total CO₂ Saved</h3>
                            <p className="text-5xl font-extrabold mb-4">15,432 kg</p>
                            <p className="text-slate-600 dark:text-slate-300">Equivalent to planting 700 trees</p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                            <h3 className="text-2xl font-bold mb-2">♻️ Resources Shared</h3>
                            <p className="text-5xl font-extrabold mb-4">3,245</p>
                            <p className="text-slate-600 dark:text-slate-300">Items kept in circulation</p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                            <h3 className="text-2xl font-bold mb-2">💰 Community Savings</h3>
                            <p className="text-5xl font-extrabold mb-4">₹89,500</p>
                            <p className="text-slate-600 dark:text-slate-300">Saved by members this year</p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                            <h3 className="text-2xl font-bold mb-2">👥 Active Members</h3>
                            <p className="text-5xl font-extrabold mb-4">1,234</p>
                            <p className="text-slate-600 dark:text-slate-300">People making a difference</p>
                        </div>
                    </div>
                </div>

                <div className="mb-12">
                    <h2 className="text-3xl font-bold mb-8">Your Impact Breakdown</h2>
                    <div className="space-y-4">
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl shadow-md flex items-center justify-between border border-slate-200 dark:border-slate-700">
                            <div>
                                <h4 className="text-xl font-bold mb-1">Tools Shared</h4>
                                <p className="text-slate-600 dark:text-slate-300">Power tools, hand tools, lawn equipment</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-2xl font-bold">12 items</span>
                                <span className="block text-sm text-green-600 dark:text-green-400">85 kg CO₂ saved</span>
                            </div>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl shadow-md flex items-center justify-between border border-slate-200 dark:border-slate-700">
                            <div>
                                <h4 className="text-xl font-bold mb-1">Parking Spaces</h4>
                                <p className="text-slate-600 dark:text-slate-300">Temporary parking shared with neighbors</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-2xl font-bold">4 spots</span>
                                <span className="block text-sm text-green-600 dark:text-green-400">45 kg CO₂ saved</span>
                            </div>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl shadow-md flex items-center justify-between border border-slate-200 dark:border-slate-700">
                            <div>
                                <h4 className="text-xl font-bold mb-1">Study Rooms</h4>
                                <p className="text-slate-600 dark:text-slate-300">Quiet spaces for work and study</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-2xl font-bold">2 rooms</span>
                                <span className="block text-sm text-green-600 dark:text-green-400">115 kg CO₂ saved</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-100 dark:bg-slate-800/50 p-8 rounded-2xl">
                    <h2 className="text-3xl font-bold mb-8 text-center">🏆 Your Achievements</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg text-center border-2 border-primary-500">
                            <span className="text-6xl mb-4 block">🌱</span>
                            <h4 className="text-xl font-bold mb-2">Eco Warrior</h4>
                            <p className="text-slate-600 dark:text-slate-300">Saved 200+ kg CO₂</p>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg text-center border-2 border-yellow-500">
                            <span className="text-6xl mb-4 block">⭐</span>
                            <h4 className="text-xl font-bold mb-2">Community Star</h4>
                            <p className="text-slate-600 dark:text-slate-300">10+ items shared</p>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg text-center border-2 border-slate-300 dark:border-slate-600 opacity-60">
                            <span className="text-6xl mb-4 block">🔒</span>
                            <h4 className="text-xl font-bold mb-2">Sustainability Hero</h4>
                            <p className="text-slate-600 dark:text-slate-300">Save 500 kg CO₂</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Impact;

