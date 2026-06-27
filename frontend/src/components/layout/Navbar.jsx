import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
    FaBell,
    FaWallet,
    FaMoon,
    FaSun,
    FaBars,
    FaTimes,
} from "react-icons/fa";
import axios from "axios";

const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(
        () => localStorage.getItem("darkMode") === "true",
    );
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const isDark = localStorage.getItem("darkMode") === "true";
        setDarkMode(isDark);
        if (isDark) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            fetchUnreadCount();
            const interval = setInterval(() => {
                fetchUnreadCount();
            }, 30000);

            const handleNotificationUpdate = () => {
                fetchUnreadCount();
            };
            window.addEventListener(
                "notificationUpdate",
                handleNotificationUpdate,
            );

            return () => {
                clearInterval(interval);
                window.removeEventListener(
                    "notificationUpdate",
                    handleNotificationUpdate,
                );
            };
        }
    }, [isAuthenticated]);

    const fetchUnreadCount = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/notifications`,
                { headers: { Authorization: `Bearer ${token}` } },
            );
            const unread = res.data.data?.filter((n) => !n.isRead).length || 0;
            setUnreadCount(unread);
        } catch (error) {
            console.error("Error fetching notification count:", error);
        }
    };

    const toggleDarkMode = () => {
        const newMode = !darkMode;
        setDarkMode(newMode);
        if (newMode) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("darkMode", "true");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("darkMode", "false");
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav className="fixed top-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-sm z-50 border-b border-gray-100 dark:border-slate-800 transition-colors duration-300">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link
                        to="/"
                        className="flex items-center gap-2 text-2xl font-bold text-teal-600 dark:text-teal-400"
                    >
                        <div className="w-8 h-8 bg-teal-600 dark:bg-teal-500 rounded-lg flex items-center justify-center">
                            <span className="text-white text-lg">U</span>
                        </div>
                        <span>UtiliShare</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-10">
                        <Link
                            to="/resources"
                            className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 font-medium transition-colors"
                        >
                            Browse Resources
                        </Link>
                        <Link
                            to="/emergency"
                            className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 font-medium transition-colors"
                        >
                            Emergency
                        </Link>
                        <Link
                            to="/about"
                            className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 font-medium transition-colors"
                        >
                            About Us
                        </Link>
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center gap-4">
                        {/* Dark Mode Toggle */}
                        <button
                            onClick={toggleDarkMode}
                            className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-slate-700 transition-all"
                            title={
                                darkMode
                                    ? "Switch to Light Mode"
                                    : "Switch to Dark Mode"
                            }
                        >
                            {darkMode ? (
                                <FaSun className="text-yellow-400" />
                            ) : (
                                <FaMoon className="text-gray-600" />
                            )}
                        </button>

                        {isAuthenticated ? (
                            <>
                                {/* Notifications */}
                                <Link
                                    to="/notifications"
                                    className="relative w-10 h-10 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-slate-700 transition-all"
                                >
                                    <FaBell className="text-gray-700 dark:text-gray-200" />
                                    {unreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                            {unreadCount > 9
                                                ? "9+"
                                                : unreadCount}
                                        </span>
                                    )}
                                </Link>

                                {/* Wallet */}
                                <Link
                                    to="/wallet"
                                    className="w-10 h-10 rounded-lg bg-teal-600 dark:bg-teal-500 flex items-center justify-center hover:bg-teal-700 dark:hover:bg-teal-600 transition-all"
                                >
                                    <FaWallet className="text-white" />
                                </Link>

                                {/* User Menu */}
                                <div className="relative group">
                                    <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-all">
                                        <div className="w-8 h-8 rounded-full bg-teal-600 dark:bg-teal-500 text-white flex items-center justify-center font-bold text-sm">
                                            {user?.name
                                                ?.charAt(0)
                                                .toUpperCase() || "U"}
                                        </div>
                                        <span className="hidden lg:block text-gray-700 dark:text-gray-200 font-medium">
                                            {user?.name?.split(" ")[0] ||
                                                "User"}
                                        </span>
                                    </button>
                                    <div className="absolute top-full right-0 mt-2 bg-white dark:bg-slate-800 shadow-lg rounded-lg min-w-[180px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all border border-gray-100 dark:border-slate-700">
                                        <Link
                                            to="/dashboard"
                                            className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors first:rounded-t-lg"
                                        >
                                            Dashboard
                                        </Link>
                                        <Link
                                            to="/profile"
                                            className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                                        >
                                            Profile
                                        </Link>
                                        <Link
                                            to="/my-resources"
                                            className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                                        >
                                            My Resources
                                        </Link>
                                        <Link
                                            to="/bookings"
                                            className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                                        >
                                            My Bookings
                                        </Link>
                                        <Link
                                            to="/settings"
                                            className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                                        >
                                            Settings
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="block w-full text-left px-4 py-3 text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors rounded-b-lg"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="hidden md:block px-5 py-2 text-teal-600 dark:text-teal-400 font-semibold hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-5 py-2 bg-teal-600 dark:bg-teal-500 text-white font-semibold rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition-colors"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}

                        {/* Mobile Menu Toggle */}
                        <button
                            className="md:hidden w-10 h-10 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center"
                            onClick={() => setMenuOpen(!menuOpen)}
                        >
                            {menuOpen ? <FaTimes /> : <FaBars />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="md:hidden bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 transition-colors duration-300">
                    <div className="container mx-auto px-4 py-4 space-y-2">
                        <Link
                            to="/resources"
                            onClick={() => setMenuOpen(false)}
                            className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            Browse Resources
                        </Link>
                        <Link
                            to="/emergency"
                            onClick={() => setMenuOpen(false)}
                            className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            Emergency
                        </Link>
                        <Link
                            to="/about"
                            onClick={() => setMenuOpen(false)}
                            className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            About Us
                        </Link>
                        {!isAuthenticated && (
                            <Link
                                to="/login"
                                onClick={() => setMenuOpen(false)}
                                className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            >
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
