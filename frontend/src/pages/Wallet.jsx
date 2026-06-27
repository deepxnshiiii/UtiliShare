import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { toast } from "react-toastify";
import { FaWallet, FaPlus, FaMinus, FaHistory } from "react-icons/fa";
import PaymentGateway from "../components/PaymentGateway";
function Wallet() {
    const { user } = useAuth();
    const [wallet, setWallet] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showPaymentGateway, setShowPaymentGateway] = useState(false);

    useEffect(() => {
        loadWallet();
    }, []);

    useEffect(() => {
        // Mark wallet as seen when page loads
        if (wallet) {
            localStorage.setItem("lastSeenWalletBalance", wallet.balance.toString());
            // Notify navbar to update badge
            window.dispatchEvent(new Event('walletUpdate'));
        }
    }, [wallet]);

    async function loadWallet() {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/wallets/my`,
                { headers: { Authorization: `Bearer ${token}` } },
            );
            setWallet(res.data.data);
            // Sort transactions by date (newest first)
            const sortedTransactions = (res.data.data?.transactions || []).sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            );
            setTransactions(sortedTransactions);
        } catch (error) {
            console.error("Error fetching wallet:", error);
        } finally {
            setIsLoading(false);
        }
    }

    function getIcon(type) {
        const creditTypes = ["deposit", "refund"];
        return creditTypes.includes(type) ? (
            <FaPlus className="icon-credit" />
        ) : (
            <FaMinus className="icon-debit" />
        );
    }

    function isCredit(type) {
        return ["deposit", "refund"].includes(type);
    }

    function getTimeAgo(date) {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);
        const intervals = {
            year: 31536000,
            month: 2592000,
            week: 604800,
            day: 86400,
            hour: 3600,
            minute: 60,
        };

        for (const [unit, secondsInUnit] of Object.entries(intervals)) {
            const interval = Math.floor(seconds / secondsInUnit);
            if (interval >= 1) {
                return `${interval} ${unit}${interval > 1 ? "s" : ""} ago`;
            }
        }
        return "Just now";
    }

    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-extrabold mb-8 text-slate-900 dark:text-slate-100 flex items-center gap-3">
                    <FaWallet className="text-primary-500" /> My Wallet
                </h1>

                {/* Balance Card */}
                <div className="bg-gradient-to-r from-primary-500 to-teal-600 text-white rounded-2xl p-8 shadow-xl mb-8 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <FaWallet className="text-6xl opacity-90" />
                        <div>
                            <p className="text-lg font-medium opacity-90 mb-1">
                                Available Balance
                            </p>
                            <h2 className="text-5xl font-extrabold">
                                ₹{wallet?.balance || 0}
                            </h2>
                        </div>
                    </div>
                    <button
                        className="px-6 py-3 bg-white text-primary-600 font-bold rounded-lg hover:bg-slate-100 transition-all shadow-lg"
                        onClick={() => setShowPaymentGateway(true)}
                    >
                        Add Funds
                    </button>
                </div>

                {/* Payment Gateway Modal */}
                {showPaymentGateway && (
                    <PaymentGateway
                        onSuccess={loadWallet}
                        onClose={() => setShowPaymentGateway(false)}
                    />
                )}

                {/* Transaction History */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-md p-8">
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-slate-900 dark:text-slate-100">
                        <FaHistory className="text-primary-500" /> Transaction
                        History
                    </h3>

                    {isLoading ? (
                        <p className="text-center py-10 text-slate-600 dark:text-slate-300">
                            Loading transactions...
                        </p>
                    ) : transactions.length === 0 ? (
                        <p className="text-center py-10 text-slate-600 dark:text-slate-300">
                            No transactions yet
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {transactions.map((transaction, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-center gap-4 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
                                >
                                    <div
                                        className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${isCredit(transaction.type) ? "bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400" : "bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400"}`}
                                    >
                                        {getIcon(transaction.type)}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                            {transaction.description}
                                        </p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            {getTimeAgo(transaction.createdAt)}
                                        </p>
                                        <p className="text-xs text-slate-400 dark:text-slate-500">
                                            {new Date(transaction.createdAt).toLocaleDateString()}{" "}
                                            {new Date(transaction.createdAt).toLocaleTimeString()}
                                        </p>
                                    </div>
                                    <div
                                        className={`text-xl font-bold ${isCredit(transaction.type) ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
                                    >
                                        {isCredit(transaction.type)
                                            ? "+"
                                            : "-"}
                                        ₹{transaction.amount}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Wallet;

