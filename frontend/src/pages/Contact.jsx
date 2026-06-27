import React, { useState } from "react";
import { toast } from "react-toastify";
import {
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaPaperPlane,
} from "react-icons/fa";
function Contact() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        toast.success("Message sent! We'll get back to you soon.");
        setFormData({ name: "", email: "", subject: "", message: "" });
    };

    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold mb-4 text-slate-900 dark:text-slate-100">
                        Contact Us
                    </h1>
                    <p className="text-lg text-slate-600 dark:text-slate-400">
                        Get in touch with our team. We're here to help!
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Contact Info Cards */}
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <FaEnvelope className="text-5xl text-primary-500 mx-auto mb-4" />
                            <h3 className="text-2xl font-bold mb-3 text-slate-900 dark:text-slate-100">
                                Email
                            </h3>
                            <p className="mb-1 text-slate-600 dark:text-slate-300">
                                support@UtiliShare.com
                            </p>
                            <p className="text-slate-600 dark:text-slate-300">
                                info@UtiliShare.com
                            </p>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <FaPhone className="text-5xl text-primary-500 mx-auto mb-4" />
                            <h3 className="text-2xl font-bold mb-3 text-slate-900 dark:text-slate-100">
                                Phone
                            </h3>
                            <p className="mb-1 text-slate-600 dark:text-slate-300">
                                +1 (555) 123-4567
                            </p>
                            <p className="text-slate-600 dark:text-slate-300">
                                Mon-Fri, 9am-6pm EST
                            </p>
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all">
                            <FaMapMarkerAlt className="text-5xl text-primary-500 mx-auto mb-4" />
                            <h3 className="text-2xl font-bold mb-3 text-slate-900 dark:text-slate-100">
                                Address
                            </h3>
                            <p className="mb-1 text-slate-600 dark:text-slate-300">
                                123 Sharing Street
                            </p>
                            <p className="text-slate-600 dark:text-slate-300">
                                Community City, CC 12345
                            </p>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700">
                        <form
                            className="space-y-6 pt-6 pb-6"
                            onSubmit={handleSubmit}
                        >
                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">
                                    Your Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter your name"
                                    className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-slate-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter your email"
                                    className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-slate-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">
                                    Subject
                                </label>
                                <input
                                    type="text"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required
                                    placeholder="What's this about?"
                                    className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all placeholder-slate-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">
                                    Message
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows="6"
                                    placeholder="Tell us how we can help..."
                                    className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all resize-none placeholder-slate-400"
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-lg transition-all hover:from-primary-600 hover:to-primary-700 hover:shadow-lg flex items-center justify-center gap-2"
                            >
                                <FaPaperPlane /> Send Message
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Contact;
