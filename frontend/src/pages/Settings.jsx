import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
    FaCog,
    FaBell,
    FaLock,
    FaEye,
    FaGlobe,
    FaTimes,
} from "react-icons/fa";
import { toast } from "react-toastify";
import axios from "axios";

function Settings() {
    const { user } = useAuth();

    // Initialize settings with saved dark mode preference
    const [settings, setSettings] = useState(() => {
        const savedDarkMode = localStorage.getItem("darkMode") === "true";
        const savedLanguage = localStorage.getItem("language") || "en";
        return {
            emailNotifications: true,
            pushNotifications: true,
            bookingReminders: true,
            marketingEmails: false,
            twoFactorAuth: false,
            publicProfile: true,
            showEmail: false,
            showPhone: false,
            darkMode: savedDarkMode,
            language: savedLanguage,
        };
    });

    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    // Handle dark mode changes from toggle only
    useEffect(() => {
        if (settings.darkMode) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("darkMode", "true");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("darkMode", "false");
        }
    }, [settings.darkMode]);

    function handleToggle(key) {
        const newValue = !settings[key];
        setSettings({ ...settings, [key]: newValue });

        if (key === "darkMode") {
            toast.success(
                newValue ? "Dark mode enabled" : "Dark mode disabled",
            );
        } else {
            toast.success("Setting updated");
        }
    }

    function handleLanguageChange(e) {
        const newLanguage = e.target.value;
        setSettings({ ...settings, language: newLanguage });
        
        // Store language preference
        localStorage.setItem('language', newLanguage);
        
        // Show appropriate message based on selected language
        const messages = {
            en: 'Language updated to English',
            hi: 'भाषा हिंदी में बदल गई',
            es: 'Idioma actualizado a Español',
            fr: 'Langue mise à jour en Français'
        };
        
        toast.success(messages[newLanguage] || 'Language updated');
    }

    async function handlePasswordChange(e) {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `${import.meta.env.VITE_API_URL}/api/auth/update-password`,
                {
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword,
                },
                {
                    headers: { Authorization: `Bearer ${token}` },
                },
            );

            toast.success("Password changed successfully!");
            setShowPasswordModal(false);
            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to change password",
            );
        }
    }

    function saveSettings() {
        // API call to save settings
        toast.success("All settings saved successfully!");
    }

    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
                <div className="mb-10 text-center">
                    <h1 className="text-4xl font-bold mb-3 flex items-center justify-center gap-3 text-slate-900 dark:text-slate-100">
                        <FaCog className="text-primary-500" /> Settings
                    </h1>
                    <p className="text-xl text-slate-600 dark:text-slate-300">Manage your account preferences and settings</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Notifications Settings */}
                    <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
                            <FaBell className="text-2xl text-primary-500" />
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Notifications</h2>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Email Notifications</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Receive notifications via email</p>
                                </div>
                                <label className="relative inline-block w-14 h-8">
                                    <input
                                        type="checkbox"
                                        checked={settings.emailNotifications}
                                        onChange={() =>
                                            handleToggle("emailNotifications")
                                        }
                                        className="sr-only peer"
                                    />
                                    <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-primary-500 transition-all cursor-pointer"></span>
                                    <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-all peer-checked:translate-x-6"></span>
                                </label>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Push Notifications</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Receive push notifications on your device</p>
                                </div>
                                <label className="relative inline-block w-14 h-8">
                                    <input
                                        type="checkbox"
                                        checked={settings.pushNotifications}
                                        onChange={() =>
                                            handleToggle("pushNotifications")
                                        }
                                        className="sr-only peer"
                                    />
                                    <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-primary-500 transition-all cursor-pointer"></span>
                                    <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-all peer-checked:translate-x-6"></span>
                                </label>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Booking Reminders</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Get reminded about upcoming bookings</p>
                                </div>
                                <label className="relative inline-block w-14 h-8">
                                    <input
                                        type="checkbox"
                                        checked={settings.bookingReminders}
                                        onChange={() =>
                                            handleToggle("bookingReminders")
                                        }
                                        className="sr-only peer"
                                    />
                                    <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-primary-500 transition-all cursor-pointer"></span>
                                    <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-all peer-checked:translate-x-6"></span>
                                </label>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Marketing Emails</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Receive updates and promotional offers</p>
                                </div>
                                <label className="relative inline-block w-14 h-8">
                                    <input
                                        type="checkbox"
                                        checked={settings.marketingEmails}
                                        onChange={() =>
                                            handleToggle("marketingEmails")
                                        }
                                        className="sr-only peer"
                                    />
                                    <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-primary-500 transition-all cursor-pointer"></span>
                                    <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-all peer-checked:translate-x-6"></span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Security Settings */}
                    <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
                            <FaLock className="text-2xl text-primary-500" />
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Security</h2>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Two-Factor Authentication</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Add an extra layer of security</p>
                                </div>
                                <label className="relative inline-block w-14 h-8">
                                    <input
                                        type="checkbox"
                                        checked={settings.twoFactorAuth}
                                        onChange={() =>
                                            handleToggle("twoFactorAuth")
                                        }
                                        className="sr-only peer"
                                    />
                                    <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-primary-500 transition-all cursor-pointer"></span>
                                    <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-all peer-checked:translate-x-6"></span>
                                </label>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Change Password</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Update your account password</p>
                                </div>
                                <button
                                    className="px-4 py-2 border-2 border-primary-500 text-primary-500 font-semibold rounded-lg hover:bg-primary-50 dark:hover:bg-slate-600 transition-all text-sm"
                                    onClick={() => setShowPasswordModal(true)}
                                >
                                    Change
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Privacy Settings */}
                    <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
                            <FaEye className="text-2xl text-primary-500" />
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Privacy</h2>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Public Profile</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Make your profile visible to others</p>
                                </div>
                                <label className="relative inline-block w-14 h-8">
                                    <input
                                        type="checkbox"
                                        checked={settings.publicProfile}
                                        onChange={() =>
                                            handleToggle("publicProfile")
                                        }
                                        className="sr-only peer"
                                    />
                                    <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-primary-500 transition-all cursor-pointer"></span>
                                    <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-all peer-checked:translate-x-6"></span>
                                </label>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Show Email</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Display email on your profile</p>
                                </div>
                                <label className="relative inline-block w-14 h-8">
                                    <input
                                        type="checkbox"
                                        checked={settings.showEmail}
                                        onChange={() =>
                                            handleToggle("showEmail")
                                        }
                                        className="sr-only peer"
                                    />
                                    <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-primary-500 transition-all cursor-pointer"></span>
                                    <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-all peer-checked:translate-x-6"></span>
                                </label>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Show Phone</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Display phone number on your profile</p>
                                </div>
                                <label className="relative inline-block w-14 h-8">
                                    <input
                                        type="checkbox"
                                        checked={settings.showPhone}
                                        onChange={() =>
                                            handleToggle("showPhone")
                                        }
                                        className="sr-only peer"
                                    />
                                    <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-primary-500 transition-all cursor-pointer"></span>
                                    <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-all peer-checked:translate-x-6"></span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Preferences */}
                    <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
                            <FaGlobe className="text-2xl text-primary-500" />
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Preferences</h2>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Dark Mode</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Switch to dark theme</p>
                                </div>
                                <label className="relative inline-block w-14 h-8">
                                    <input
                                        type="checkbox"
                                        checked={settings.darkMode}
                                        onChange={() =>
                                            handleToggle("darkMode")
                                        }
                                        className="sr-only peer"
                                    />
                                    <span className="absolute inset-0 bg-slate-300 dark:bg-slate-600 rounded-full peer-checked:bg-primary-500 transition-all cursor-pointer"></span>
                                    <span className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-all peer-checked:translate-x-6"></span>
                                </label>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                                <div className="flex-1">
                                    <h4 className="font-bold mb-1 text-slate-900 dark:text-slate-100">Language</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-300">Choose your preferred language</p>
                                </div>
                                <select
                                    className="px-4 py-2 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 font-semibold focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-slate-900 dark:text-slate-100"
                                    value={settings.language}
                                    onChange={handleLanguageChange}
                                >
                                    <option value="en">English</option>
                                    <option value="hi">हिंदी</option>
                                    <option value="es">Español</option>
                                    <option value="fr">Français</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <button
                        className="px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-lg hover:from-primary-600 hover:to-primary-700 hover:shadow-lg transition-all text-lg"
                        onClick={saveSettings}
                    >
                        Save All Changes
                    </button>
                </div>

                {/* Password Change Modal */}
                {showPasswordModal && (
                    <div
                        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowPasswordModal(false)}
                    >
                        <div
                            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-700">
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Change Password</h2>
                                <button
                                    className="text-2xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                                    onClick={() => setShowPasswordModal(false)}
                                >
                                    <FaTimes />
                                </button>
                            </div>
                            <form onSubmit={handlePasswordChange} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-bold mb-2 text-slate-900 dark:text-slate-100">Current Password</label>
                                    <input
                                        type="password"
                                        className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                                        value={passwordData.currentPassword}
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                currentPassword: e.target.value,
                                            })
                                        }
                                        required
                                        placeholder="Enter current password"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2 text-slate-900 dark:text-slate-100">New Password</label>
                                    <input
                                        type="password"
                                        className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                                        value={passwordData.newPassword}
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                newPassword: e.target.value,
                                            })
                                        }
                                        required
                                        placeholder="Enter new password"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2 text-slate-900 dark:text-slate-100">Confirm New Password</label>
                                    <input
                                        type="password"
                                        className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                confirmPassword: e.target.value,
                                            })
                                        }
                                        required
                                        placeholder="Confirm new password"
                                    />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="button"
                                        className="flex-1 px-6 py-3 border-2 border-primary-500 text-primary-500 font-semibold rounded-lg hover:bg-primary-50 dark:hover:bg-slate-700 transition-all"
                                        onClick={() =>
                                            setShowPasswordModal(false)
                                        }
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-lg hover:from-primary-600 hover:to-primary-700 hover:shadow-lg transition-all"
                                    >
                                        Update Password
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Settings;
