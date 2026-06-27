import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    FaTools,
    FaCalendar,
    FaWallet,
    FaTrophy,
    FaLeaf,
    FaBox,
    FaPlus,
    FaChartLine,
} from "react-icons/fa";
import api from "../services/api";

function Dashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        myResources: 0,
        activeBookings: 0,
        completedBookings: 0,
        walletBalance: 0,
        gamificationPoints: 0,
        co2Saved: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    async function loadDashboardData() {
        try {
            const resRes = await api.get("/resources/my/listings");
            const bookRes = await api.get("/bookings/my");

            const activeStatuses = ["pending", "accepted", "active"];
            const activeCount = bookRes.data.data?.filter((b) =>
                activeStatuses.includes(b.status)
            ).length || 0;
            const completedCount = bookRes.data.data?.filter(
                (b) => b.status === "completed"
            ).length || 0;

            setStats({
                myResources: resRes.data.data?.length || 0,
                activeBookings: activeCount,
                completedBookings: completedCount,
                walletBalance: user.walletBalance || 0,
                gamificationPoints: user.gamificationPoints || 0,
                co2Saved: user.sustainabilityStats?.totalCO2Saved || 0,
            });
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setLoading(false);
        }
    }

    const handleQuickAction = (e, path) => {
        e.preventDefault();
        navigate(path);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pt-28 pb-12 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-6">
                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                        Welcome back, {user?.name?.split(" ")[0]}! 👋
                    </h1>
                    <p className="text-base text-gray-600 dark:text-gray-300">
                        Here's your dashboard overview
                    </p>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 border-4 border-teal-600 dark:border-teal-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-lg text-gray-600 dark:text-gray-300">Loading dashboard...</p>
                    </div>
                ) : (
                    <>
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                            <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 hover:shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                                        <FaTools className="text-xl text-white" />
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.myResources}</p>
                                    </div>
                                </div>
                                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">My Resources</p>
                            </div>

                            <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 hover:shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-md">
                                        <FaCalendar className="text-xl text-white" />
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.activeBookings}</p>
                                    </div>
                                </div>
                                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">Active Bookings</p>
                            </div>

                            <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 hover:shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                                        <FaWallet className="text-xl text-white" />
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">₹{stats.walletBalance}</p>
                                    </div>
                                </div>
                                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">Wallet Balance</p>
                            </div>

                            <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 hover:shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md">
                                        <FaTrophy className="text-xl text-white" />
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.gamificationPoints}</p>
                                    </div>
                                </div>
                                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">Reward Points</p>
                            </div>

                            <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 hover:shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                                        <FaLeaf className="text-xl text-white" />
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.co2Saved.toFixed(1)}</p>
                                    </div>
                                </div>
                                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">CO₂ Saved (kg)</p>
                            </div>

                            <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 hover:shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                                        <FaChartLine className="text-xl text-white" />
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.completedBookings}</p>
                                    </div>
                                </div>
                                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">Completed</p>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    Quick Actions
                                </h2>
                                <Link
                                    to="/resources/create"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold rounded-xl hover:from-teal-600 hover:to-teal-700 transition-all shadow-md hover:shadow-lg text-sm"
                                >
                                    <FaPlus /> List Resource
                                </Link>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { href: "/my-resources", icon: FaBox, label: "My Resources", gradient: "from-blue-500 to-blue-600" },
                                    { href: "/bookings", icon: FaCalendar, label: "My Bookings", gradient: "from-green-500 to-green-600" },
                                    { href: "/wallet", icon: FaWallet, label: "Wallet", gradient: "from-teal-500 to-teal-600" },
                                    { href: "/profile", icon: FaTrophy, label: "Profile", gradient: "from-orange-500 to-orange-600" },
                                ].map((action) => (
                                    <a
                                        key={action.href}
                                        href={action.href}
                                        onClick={(e) => handleQuickAction(e, action.href)}
                                        className="group p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-700/50 dark:to-slate-600/50 rounded-2xl text-center hover:shadow-xl transition-all border border-gray-200 dark:border-slate-600 hover:scale-105"
                                    >
                                        <div className={`w-12 h-12 bg-gradient-to-br ${action.gradient} rounded-xl flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 transition-transform`}>
                                            <action.icon className="text-xl text-white" />
                                        </div>
                                        <p className="font-bold text-gray-900 dark:text-gray-100 text-sm">
                                            {action.label}
                                        </p>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
