import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 px-4 text-slate-900 dark:text-slate-100">
            <div className="text-center text-slate-900 dark:text-slate-100">
                <h1 className="text-9xl font-extrabold text-primary-500 mb-4 text-slate-900 dark:text-slate-100">
                    404
                </h1>
                <h2 className="text-4xl font-bold mb-4 text-slate-900 dark:text-slate-100" >
                    Page Not Found
                </h2>
                <p className="text-xl mb-8 text-slate-900 dark:text-slate-100" >
                    The page you're looking for doesn't exist.
                </p>
                <Link
                    to="/"
                    className="px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold text-lg rounded-lg hover:from-primary-600 hover:to-primary-700 hover:shadow-xl transition-all inline-block text-slate-900 dark:text-slate-100"
                >
                    Go Home
                </Link>
            </div>
        </div>
    );
};

export default NotFound;

