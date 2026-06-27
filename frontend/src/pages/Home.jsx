import React from "react";
import { Link } from "react-router-dom";
import {
    FaTools,
    FaParking,
    FaBook,
    FaUsers,
    FaCheckCircle,
    FaArrowRight,
} from "react-icons/fa";

function Home() {
    return (
        <div className="min-h-screen pt-16">
            {/* Hero Section with Mint Background */}
            <section className="bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 min-h-[calc(100vh-4rem)] flex items-center px-4 relative overflow-hidden transition-colors duration-300">
                {/* Decorative gradient circles */}
                <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-teal-400/20 to-emerald-400/20 dark:from-teal-500/10 dark:to-emerald-500/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-br from-cyan-400/20 to-teal-400/20 dark:from-cyan-500/10 dark:to-teal-500/10 rounded-full blur-3xl"></div>
                <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-gradient-to-br from-emerald-400/10 to-cyan-400/10 dark:from-emerald-500/5 dark:to-cyan-500/5 rounded-full blur-2xl"></div>
                <div className="absolute bottom-32 left-20 w-80 h-80 bg-gradient-to-br from-yellow-400/15 to-orange-400/15 dark:from-yellow-500/8 dark:to-orange-500/8 rounded-full blur-3xl"></div>

                <div className="container mx-auto max-w-6xl relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Left Content */}
                        <div className="space-y-6">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-full shadow-sm border border-gray-100 dark:border-slate-700">
                                <span className="text-2xl">👋</span>
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                    Welcome to UtiliShare
                                </span>
                            </div>

                            <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                                <span className="bg-gradient-to-r from-teal-500 to-emerald-600 dark:from-teal-400 dark:to-emerald-500 bg-clip-text text-transparent">
                                    Share Resources,
                                </span>
                                <br />
                                <span className="text-gray-900 dark:text-gray-100">
                                    Build Community
                                </span>
                            </h1>

                            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                                Connect with your neighbors to share tools,
                                parking spaces, study rooms, and utilities. Save
                                money, reduce waste, and strengthen your
                                community bonds.
                            </p>

                            {/* Features List */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <FaCheckCircle className="text-teal-600 dark:text-teal-400 text-xl flex-shrink-0" />
                                    <span className="text-gray-700 dark:text-gray-200 font-medium">
                                        Verified & trusted community
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaCheckCircle className="text-teal-600 dark:text-teal-400 text-xl flex-shrink-0" />
                                    <span className="text-gray-700 dark:text-gray-200 font-medium">
                                        Real-time availability
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaCheckCircle className="text-teal-600 dark:text-teal-400 text-xl flex-shrink-0" />
                                    <span className="text-gray-700 dark:text-gray-200 font-medium">
                                        Secure payment system
                                    </span>
                                </div>
                            </div>

                            {/* CTA Buttons */}
                            <div className="flex flex-wrap gap-4 pt-4">
                                <Link
                                    to="/resources"
                                    className="inline-flex items-center gap-2 px-8 py-4 bg-teal-600 dark:bg-teal-500 text-white font-semibold rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition-all shadow-lg hover:shadow-xl"
                                >
                                    Browse Resources
                                    <FaArrowRight />
                                </Link>
                                <Link
                                    to="/register"
                                    className="inline-flex items-center gap-2 px-8 py-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm text-teal-600 dark:text-teal-400 font-semibold rounded-lg border-2 border-teal-600 dark:border-teal-500 hover:bg-teal-50 dark:hover:bg-slate-700/80 transition-all"
                                >
                                    Get Started Free
                                </Link>
                            </div>
                        </div>

                        {/* Right - Category Cards */}
                        <div className="grid grid-cols-2 gap-4">
                            <Link
                                to="/resources?category=tools"
                                className="group bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:scale-105 transform"
                            >
                                <div className="flex flex-col items-center justify-center text-center h-full space-y-4">
                                    <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <FaTools className="text-4xl text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white">
                                        Tools
                                    </h3>
                                </div>
                            </Link>

                            <Link
                                to="/resources?category=parking"
                                className="group bg-gradient-to-br from-pink-500 to-pink-600 dark:from-pink-600 dark:to-pink-700 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:scale-105 transform"
                            >
                                <div className="flex flex-col items-center justify-center text-center h-full space-y-4">
                                    <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <FaParking className="text-4xl text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white">
                                        Parking
                                    </h3>
                                </div>
                            </Link>

                            <Link
                                to="/resources?category=event_equipment"
                                className="group bg-gradient-to-br from-orange-500 to-orange-600 dark:from-orange-600 dark:to-orange-700 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:scale-105 transform"
                            >
                                <div className="flex flex-col items-center justify-center text-center h-full space-y-4">
                                    <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <FaBook className="text-4xl text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white">
                                        Events
                                    </h3>
                                </div>
                            </Link>

                            <Link
                                to="/resources?category=groups"
                                className="group bg-gradient-to-br from-teal-500 to-teal-600 dark:from-teal-600 dark:to-teal-700 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all hover:scale-105 transform"
                            >
                                <div className="flex flex-col items-center justify-center text-center h-full space-y-4">
                                    <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <FaUsers className="text-4xl text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white">
                                        Groups
                                    </h3>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-white dark:bg-slate-800/30 backdrop-blur-sm transition-colors duration-300">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
                        <div className="text-center">
                            <div className="text-4xl font-bold text-teal-600 dark:text-teal-400 mb-2">
                                5000+
                            </div>
                            <div className="text-gray-600 dark:text-gray-300">
                                Active Users
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-teal-600 dark:text-teal-400 mb-2">
                                1200+
                            </div>
                            <div className="text-gray-600 dark:text-gray-300">
                                Resources Shared
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-teal-600 dark:text-teal-400 mb-2">
                                850+
                            </div>
                            <div className="text-gray-600 dark:text-gray-300">
                                Communities
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-teal-600 dark:text-teal-400 mb-2">
                                3.5T
                            </div>
                            <div className="text-gray-600 dark:text-gray-300">
                                CO₂ Saved
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-20 bg-gray-50 dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                            How It Works
                        </h2>
                        <p className="text-lg text-gray-600 dark:text-gray-300">
                            Get started in three simple steps
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-gray-100 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                                    1
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                                Sign Up
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300">
                                Create your free account and join the community
                            </p>
                        </div>

                        <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-gray-100 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                                    2
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                                Browse & Book
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300">
                                Find resources nearby and book instantly
                            </p>
                        </div>

                        <div className="bg-white dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-gray-100 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                                    3
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                                Share & Earn
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300">
                                List your resources and earn while helping
                                others
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-br from-teal-600 to-teal-700 dark:from-teal-700 dark:to-teal-800">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-4xl font-bold text-white mb-6">
                        Ready to Start Sharing?
                    </h2>
                    <p className="text-xl text-teal-100 mb-8 max-w-2xl mx-auto">
                        Join thousands of community members saving money and
                        reducing waste
                    </p>
                    <Link
                        to="/register"
                        className="inline-flex items-center gap-2 px-10 py-4 bg-white text-teal-600 font-bold rounded-lg hover:bg-gray-100 transition-all shadow-lg text-lg"
                    >
                        Create Free Account
                        <FaArrowRight />
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default Home;
