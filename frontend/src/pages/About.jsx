import React from "react";
import { Link } from "react-router-dom";
import {
    FaLeaf,
    FaUsers,
    FaLightbulb,
    FaShieldAlt,
    FaArrowRight,
    FaChartLine,
    FaGlobe,
    FaHeart,
} from "react-icons/fa";
function About() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pt-16 transition-colors duration-300">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-primary-500 via-teal-500 to-primary-600 dark:from-teal-800 dark:via-teal-700 dark:to-teal-800 py-20 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center">
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white">
                            Building a{" "}
                            <span className="text-yellow-300">
                                Sustainable Future
                            </span>
                            <br />
                            Through Community Sharing
                        </h1>
                        <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-white">
                            UtiliShare connects neighbors to share resources,
                            reduce waste, and build stronger communities. Join
                            thousands who are making a difference.
                        </p>
                        <div className="flex flex-wrap gap-4 justify-center">
                            <Link
                                to="/register"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-500 font-bold rounded-lg hover:bg-slate-50 hover:shadow-xl transition-all text-lg"
                            >
                                Join Our Community <FaArrowRight />
                            </Link>
                            <Link
                                to="/resources"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white hover:text-primary-500 transition-all text-lg"
                            >
                                Explore Resources
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-16">
                {/* Mission Section */}
                <div className="text-center mb-20">
                    <div className="inline-block px-4 py-2 bg-primary-100 dark:bg-teal-900/40 text-primary-600 dark:text-teal-400 rounded-full text-sm font-semibold mb-4">
                        Our Mission
                    </div>
                    <h2 className="text-4xl md:text-5xl font-bold mb-6 text-slate-900 dark:text-slate-100">
                        Share More. Waste Less.
                        <br />
                        <span className="bg-gradient-to-r from-primary-500 to-teal-600 bg-clip-text text-transparent">
                            Build Community.
                        </span>
                    </h2>
                    <p className="text-xl max-w-3xl mx-auto leading-relaxed text-slate-600 dark:text-slate-300">
                        We're on a mission to transform how communities share
                        resources. By connecting people who have with those who
                        need, we're creating a more sustainable, connected, and
                        economically efficient world.
                    </p>
                </div>

                {/* Values Section */}
                <div className="mb-20">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaLeaf className="text-3xl text-green-600 dark:text-green-400" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-slate-100">
                                Sustainability First
                            </h3>
                            <p className="text-slate-600 dark:text-slate-300">
                                Reduce environmental footprint through shared
                                resource utilization and conscious consumption
                            </p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaUsers className="text-3xl text-blue-600 dark:text-blue-400" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-slate-100">
                                Community Power
                            </h3>
                            <p className="text-slate-600 dark:text-slate-300">
                                Build meaningful connections between neighbors
                                and strengthen local communities
                            </p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaLightbulb className="text-3xl text-purple-600 dark:text-purple-400" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-slate-100">
                                Smart Innovation
                            </h3>
                            <p className="text-slate-600 dark:text-slate-300">
                                Leverage cutting-edge technology to make
                                resource sharing simple and accessible
                            </p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaShieldAlt className="text-3xl text-orange-600 dark:text-orange-400" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-slate-100">
                                Trust & Safety
                            </h3>
                            <p className="text-slate-600 dark:text-slate-300">
                                Foster a secure, reliable platform with verified
                                users and community-driven trust
                            </p>
                        </div>
                    </div>
                </div>

                {/* Story Section */}
                <div className="mb-20">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="inline-block px-4 py-2 bg-primary-100 dark:bg-teal-900/40 text-primary-600 dark:text-teal-400 rounded-full text-sm font-semibold mb-4">
                                Our Story
                            </div>
                            <h2 className="text-4xl font-bold mb-6 text-slate-900 dark:text-slate-100">
                                From Idea to{" "}
                                <span className="bg-gradient-to-r from-primary-500 to-teal-600 bg-clip-text text-transparent">
                                    Impact
                                </span>
                            </h2>
                            <p className="mb-4 leading-relaxed text-slate-600 dark:text-slate-300">
                                Founded in 2026, UtiliShare was born from a
                                simple observation: most resources sit idle for
                                the majority of their lifetime. Power tools used
                                once a year, parking spaces empty during work
                                hours, camping gear collecting dust in garages.
                            </p>
                            <p className="mb-6 leading-relaxed text-slate-600 dark:text-slate-300">
                                We saw an opportunity to unlock this hidden
                                potential. By creating a trusted platform where
                                neighbors can easily share resources, we're
                                helping people save money, reduce waste, and
                                build stronger communities.
                            </p>
                            <div className="flex flex-wrap gap-6">
                                <div className="flex items-center gap-3">
                                    <FaGlobe className="text-2xl text-primary-500" />
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        50+ Cities
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaUsers className="text-2xl text-primary-500" />
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        50K+ Members
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaHeart className="text-2xl text-primary-500" />
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        100K+ Shares
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <div className="bg-gradient-to-br from-primary-500 to-teal-600 dark:from-teal-700 dark:to-teal-800 p-10 rounded-2xl shadow-xl text-center transition-colors duration-300">
                                <FaChartLine className="text-6xl text-white mx-auto mb-6" />
                                <h4 className="text-2xl font-bold mb-4 text-white">
                                    Growing Impact
                                </h4>
                                <p className="text-lg leading-relaxed text-white">
                                    Our community has saved over $2M and
                                    prevented 500 tons of CO₂ emissions
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Impact Stats */}
                <div className="mb-20">
                    <div className="text-center mb-12">
                        <div className="inline-block px-4 py-2 bg-primary-100 dark:bg-teal-900/40 text-primary-600 dark:text-teal-400 rounded-full text-sm font-semibold mb-4">
                            Our Impact
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-slate-100">
                            Making a{" "}
                            <span className="bg-gradient-to-r from-primary-500 to-teal-600 bg-clip-text text-transparent">
                                Real Difference
                            </span>
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="text-5xl font-bold mb-2 text-primary-600 dark:text-primary-400">
                                50K+
                            </div>
                            <div className="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-100">
                                Active Users
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Growing community of sharers
                            </p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="text-5xl font-bold mb-2 text-primary-600 dark:text-primary-400">
                                100K+
                            </div>
                            <div className="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-100">
                                Resources Shared
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Items in circulation
                            </p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="text-5xl font-bold mb-2 text-primary-600 dark:text-primary-400">
                                500T
                            </div>
                            <div className="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-100">
                                CO₂ Saved
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Environmental impact
                            </p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <div className="text-5xl font-bold mb-2 text-primary-600 dark:text-primary-400">
                                $2M+
                            </div>
                            <div className="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-100">
                                Money Saved
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Community savings
                            </p>
                        </div>
                    </div>
                </div>

                {/* CTA Section */}
                <div className="bg-gradient-to-r from-primary-500 to-teal-600 dark:from-teal-800 dark:to-teal-700 rounded-2xl p-12 text-center transition-colors duration-300">
                    <h2 className="text-4xl font-bold mb-4 text-white">
                        Ready to Make an Impact?
                    </h2>
                    <p className="text-xl mb-8 max-w-2xl mx-auto text-white">
                        Join thousands of community members who are sharing
                        resources, saving money, and building a more sustainable
                        future.
                    </p>
                    <div className="flex flex-wrap gap-4 justify-center">
                        <Link
                            to="/register"
                            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-500 font-bold rounded-lg hover:bg-slate-50 hover:shadow-xl transition-all text-lg"
                        >
                            Get Started Free <FaArrowRight />
                        </Link>
                        <Link
                            to="/contact"
                            className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white hover:text-primary-500 transition-all text-lg"
                        >
                            Contact Us
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default About;
