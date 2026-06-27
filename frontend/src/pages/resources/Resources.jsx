import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
    FaSearch,
    FaFilter,
    FaMapMarkerAlt,
    FaTimes,
    FaPlus,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

function Resources() {
    const { user } = useAuth();
    const [resources, setResources] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: "",
        category: "",
        minPrice: "",
        maxPrice: "",
    });

    useEffect(() => {
        getResources();
    }, []);

    async function getResources() {
        try {
            const params = {};
            if (filters.search) params.search = filters.search;
            if (filters.category) params.category = filters.category;
            if (filters.minPrice) params.minPrice = filters.minPrice;
            if (filters.maxPrice) params.maxPrice = filters.maxPrice;

            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/resources`,
                { params },
            );
            setResources(res.data.data || []);
        } catch (error) {
            setResources([]);
        } finally {
            setIsLoading(false);
        }
    }

    function handleFilterChange(e) {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    }

    function handleSearch(e) {
        e.preventDefault();
        getResources();
    }

    function clearFilters() {
        setFilters({
            search: "",
            category: "",
            minPrice: "",
            maxPrice: "",
        });
        setTimeout(() => getResources(), 0);
    }

    const hasActiveFilters =
        filters.search ||
        filters.category ||
        filters.minPrice ||
        filters.maxPrice;

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pt-28 pb-10 px-4 transition-colors duration-300">
            <div className="container mx-auto max-w-7xl">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                        Browse Resources
                    </h1>
                    <Link
                        to="/resources/create"
                        className="px-6 py-3 bg-teal-600 dark:bg-teal-500 text-white font-semibold rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition-all flex items-center gap-2"
                    >
                        <FaPlus /> List Resource
                    </Link>
                </div>

                {/* Filters */}
                <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-md border border-gray-100 dark:border-slate-700 p-6 mb-8">
                    <form onSubmit={handleSearch} className="space-y-4">
                        <div className="relative">
                            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                name="search"
                                className="w-full pl-12 pr-12 py-3 rounded-lg border border-gray-300 dark:border-slate-600 focus:ring-2 focus:ring-teal-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
                                placeholder="Search resources..."
                                value={filters.search}
                                onChange={handleFilterChange}
                            />
                            {filters.search && (
                                <button
                                    type="button"
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    onClick={() =>
                                        setFilters({ ...filters, search: "" })
                                    }
                                >
                                    <FaTimes />
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                            <select
                                name="category"
                                className="px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 focus:ring-2 focus:ring-teal-500 dark:bg-slate-700 dark:text-white"
                                value={filters.category}
                                onChange={handleFilterChange}
                            >
                                <option value="">All Categories</option>
                                <option value="tools">🔧 Tools</option>
                                <option value="parking">🚗 Parking</option>
                                <option value="study_room">
                                    📚 Study Room
                                </option>
                                <option value="event_equipment">
                                    🎉 Event Equipment
                                </option>
                                <option value="vehicles">🚙 Vehicles</option>
                                <option value="electronics">
                                    💻 Electronics
                                </option>
                                <option value="sports">⚽ Sports</option>
                            </select>

                            <div className="flex items-center gap-2 md:col-span-2">
                                <input
                                    type="number"
                                    name="minPrice"
                                    className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 focus:ring-2 focus:ring-teal-500 dark:bg-slate-700 dark:text-white"
                                    placeholder="Min Price"
                                    value={filters.minPrice}
                                    onChange={handleFilterChange}
                                />
                                <span className="text-gray-400">-</span>
                                <input
                                    type="number"
                                    name="maxPrice"
                                    className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 focus:ring-2 focus:ring-teal-500 dark:bg-slate-700 dark:text-white"
                                    placeholder="Max Price"
                                    value={filters.maxPrice}
                                    onChange={handleFilterChange}
                                />
                            </div>

                            <button
                                type="submit"
                                className="px-6 py-3 bg-teal-600 dark:bg-teal-500 text-white font-semibold rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition-all flex items-center justify-center gap-2 col-span-2 md:col-span-1"
                            >
                                <FaFilter /> Search
                            </button>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    className="px-6 py-3 border-2 border-teal-600 text-teal-600 dark:text-teal-400 font-semibold rounded-lg hover:bg-teal-50 dark:hover:bg-slate-700 transition-all col-span-2 md:col-span-1"
                                    onClick={clearFilters}
                                >
                                    <FaTimes /> Clear
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Resources Grid */}
                {isLoading ? (
                    <p className="text-center py-20 text-gray-600 dark:text-gray-400">
                        Loading resources...
                    </p>
                ) : resources.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-xl text-gray-600 dark:text-gray-400">
                            No resources found
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {resources.map((resource) => (
                            <Link
                                to={`/resources/${resource._id}`}
                                key={resource._id}
                                className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden border border-gray-100 dark:border-slate-700"
                            >
                                <div className="relative h-48 overflow-hidden bg-gray-200 dark:bg-slate-700">
                                    {resource.images &&
                                    resource.images.length > 0 ? (
                                        <img
                                            src={resource.images[0]}
                                            alt={resource.title}
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            No Image
                                        </div>
                                    )}
                                    <span className="absolute top-3 right-3 px-3 py-1 bg-teal-600 dark:bg-teal-500 text-white rounded-full text-xs font-semibold">
                                        {resource.category}
                                    </span>
                                </div>

                                <div className="p-6">
                                    <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white line-clamp-1">
                                        {resource.title}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                                        {resource.description?.substring(
                                            0,
                                            100,
                                        )}
                                        ...
                                    </p>

                                    <div className="flex items-center justify-between mb-4">
                                        <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                                            ₹{resource.pricing?.rentalFee || 0}/
                                            {resource.pricing?.feeType || "day"}
                                        </div>
                                        <div className="flex items-center gap-1 text-gray-500 text-sm">
                                            <FaMapMarkerAlt />
                                            {resource.location?.city ||
                                                "Location"}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-slate-700">
                                        <span
                                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                                resource.isActive &&
                                                resource.owner?._id !==
                                                    user?._id
                                                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                                                    : "bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-400"
                                            }`}
                                        >
                                            {resource.isActive &&
                                            resource.owner?._id !== user?._id
                                                ? "Available"
                                                : "Unavailable"}
                                        </span>
                                        <span className="text-sm text-gray-500 dark:text-gray-400">
                                            By {resource.owner?.name || "Owner"}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Resources;
