import React from "react";
import { Link } from "react-router-dom";
import { FaGithub, FaTwitter, FaLinkedin, FaEnvelope } from "react-icons/fa";

const Footer = () => {
    return (
        <footer className="bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 py-12 mt-auto">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-8">
                    {/* Brand */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-teal-600 dark:bg-teal-500 rounded-lg flex items-center justify-center">
                                <span className="text-white text-lg font-bold">
                                    U
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                UtiliShare
                            </h3>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                            Share resources, reduce waste, build community
                        </p>
                        <div className="flex gap-3">
                            <a
                                href="https://github.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center hover:bg-teal-600 dark:hover:bg-teal-500 hover:text-white transition-all"
                            >
                                <FaGithub size={16} />
                            </a>
                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center hover:bg-teal-600 dark:hover:bg-teal-500 hover:text-white transition-all"
                            >
                                <FaTwitter size={16} />
                            </a>
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center hover:bg-teal-600 dark:hover:bg-teal-500 hover:text-white transition-all"
                            >
                                <FaLinkedin size={16} />
                            </a>
                            <a
                                href="mailto:support@UtiliShare.com"
                                className="w-9 h-9 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center hover:bg-teal-600 dark:hover:bg-teal-500 hover:text-white transition-all"
                            >
                                <FaEnvelope size={16} />
                            </a>
                        </div>
                    </div>

                    {/* Product */}
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-4">
                            Product
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link
                                    to="/resources"
                                    className="text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                                >
                                    Browse Resources
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/emergency"
                                    className="text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                                >
                                    Emergency Resources
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-4">
                            Support
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link
                                    to="/about"
                                    className="text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                                >
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/faq"
                                    className="text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                                >
                                    FAQ
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/contact"
                                    className="text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                                >
                                    Contact Us
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-4">
                            Legal
                        </h4>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link
                                    to="/privacy"
                                    className="text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                                >
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/terms"
                                    className="text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                                >
                                    Terms of Service
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom */}
                <div className="border-t border-gray-100 dark:border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
                    <p className="text-gray-600 dark:text-gray-400">
                        &copy; {new Date().getFullYear()} UtiliShare. All rights
                        reserved.
                    </p>
                    <p className="text-gray-600 dark:text-gray-400">
                        Made with ❤️ for sustainability
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
