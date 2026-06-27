import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { FaPlus, FaEdit, FaTrash, FaEye } from "react-icons/fa";
import { toast } from "react-toastify";

function MyResources() {
    const [resources, setResources] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        getMyResources();
    }, []);

    async function getMyResources() {
        try {
            const response = await api.get("/resources/my/listings");
            setResources(response.data.data || []);
        } catch (error) {
            toast.error("Failed to load your resources");
        } finally {
            setIsLoading(false);
        }
    }

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this resource?")) {
            return;
        }

        try {
            await api.delete(`/resources/${id}`);
            toast.success("Resource deleted successfully");
            getMyResources();
        } catch (error) {
            toast.error("Failed to delete resource");
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pt-28 pb-12 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-6">
                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        My Resources
                    </h1>
                    <p className="text-base text-gray-600 dark:text-gray-300">
                        Manage and track your shared resources
                    </p>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 border-4 border-teal-600 dark:border-teal-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-lg text-gray-600 dark:text-gray-300">
                            Loading your resources...
                        </p>
                    </div>
                ) : resources.length === 0 ? (
                    <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-lg p-16 text-center border border-gray-100 dark:border-slate-700">
                        <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center shadow-lg">
                            <FaPlus className="text-4xl text-white" />
                        </div>
                        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
                            No Resources Yet
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-md mx-auto">
                            Start sharing your resources with the community and
                            make an impact!
                        </p>
                        <Link
                            to="/resources/create"
                            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold rounded-xl hover:from-teal-600 hover:to-teal-700 transition-all shadow-md hover:shadow-lg"
                        >
                            <FaPlus /> List Your First Resource
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-between items-center mb-6">
                            <p className="text-gray-600 dark:text-gray-300">
                                <strong className="text-gray-900 dark:text-gray-100">
                                    {resources.length}
                                </strong>{" "}
                                {resources.length === 1
                                    ? "resource"
                                    : "resources"}{" "}
                                listed
                            </p>
                            <Link
                                to="/resources/create"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold rounded-xl hover:from-teal-600 hover:to-teal-700 transition-all shadow-md hover:shadow-lg"
                            >
                                <FaPlus /> Add New Resource
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {resources.map((resource) => (
                                <div
                                    key={resource._id}
                                    className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-xl transition-all"
                                >
                                    <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-slate-700/50">
                                        {resource.images &&
                                        resource.images.length > 0 ? (
                                            <img
                                                src={resource.images[0]}
                                                alt={resource.title}
                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <span className="text-gray-400 dark:text-gray-500 font-medium">
                                                    No Image
                                                </span>
                                            </div>
                                        )}
                                        <span className="absolute top-3 right-3 px-3 py-1 bg-teal-600 dark:bg-teal-500 text-white text-xs font-semibold rounded-full shadow-md">
                                            {resource.category}
                                        </span>
                                        <span
                                            className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold shadow-md ${resource.isActive ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}
                                        >
                                            {resource.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                    </div>

                                    <div className="p-6">
                                        <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-gray-100 line-clamp-1">
                                            {resource.title}
                                        </h3>
                                        <p className="mb-4 line-clamp-2 text-sm text-gray-600 dark:text-gray-300">
                                            {resource.description}
                                        </p>

                                        <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-100 dark:border-slate-600">
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                                    Rental Fee
                                                </p>
                                                <span className="text-xl font-bold text-teal-600 dark:text-teal-400">
                                                    ₹
                                                    {resource.pricing
                                                        ?.rentalFee || 0}
                                                </span>
                                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                                    /
                                                    {resource.pricing
                                                        ?.feeType || "day"}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                                    {resource.stats?.views || 0}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    Views
                                                </p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                                    {resource.stats?.bookings ||
                                                        0}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    Bookings
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <Link
                                                to={`/resources/${resource._id}`}
                                                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2.5 border-2 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-all text-sm"
                                            >
                                                <FaEye /> View
                                            </Link>
                                            <Link
                                                to={`/resources/edit/${resource._id}`}
                                                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all text-sm shadow-md"
                                            >
                                                <FaEdit /> Edit
                                            </Link>
                                            <button
                                                onClick={() =>
                                                    handleDelete(resource._id)
                                                }
                                                className="px-3 py-2.5 bg-red-600 dark:bg-red-500 text-white font-semibold rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-all text-sm shadow-md"
                                                title="Delete"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default MyResources;
