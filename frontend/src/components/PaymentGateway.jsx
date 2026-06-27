import { useState } from "react";
import { FaCreditCard, FaWallet } from "react-icons/fa";
import api from "../services/api";
import { toast } from "react-toastify";

const loadRazorpayScript = () =>
    new Promise((resolve) => {
        if (document.getElementById("razorpay-script")) return resolve(true);
        const script = document.createElement("script");
        script.id = "razorpay-script";
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });

const PaymentGateway = ({ onSuccess, onClose }) => {
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);

    const handlePayment = async () => {
        if (!amount || amount < 1) {
            toast.error("Please enter amount (minimum ₹1)");
            return;
        }

        setLoading(true);

        const loaded = await loadRazorpayScript();
        if (!loaded) {
            toast.error(
                "Failed to load Razorpay. Check your internet connection.",
            );
            setLoading(false);
            return;
        }

        try {
            const { data } = await api.post("/payments/create-order", {
                amount: parseFloat(amount),
            });

            const options = {
                key: data.data.keyId,
                amount: data.data.amount,
                currency: data.data.currency,
                name: "UtiliShare",
                description: "Wallet Recharge",
                order_id: data.data.orderId,
                handler: async (response) => {
                    try {
                        await api.post("/payments/verify", {
                            paymentId: data.data.paymentId,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });
                        toast.success(
                            `₹${amount} added to wallet successfully!`,
                        );
                        onSuccess && onSuccess();
                        onClose && onClose();
                    } catch (err) {
                        toast.error(
                            "Payment verification failed. Contact support.",
                        );
                    }
                    setLoading(false);
                },
                prefill: { name: "", email: "", contact: "" },
                theme: { color: "#0d9488" },
                modal: {
                    ondismiss: () => {
                        toast.info("Payment cancelled");
                        setLoading(false);
                    },
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.on("payment.failed", function (response) {
                toast.error(`Payment failed: ${response.error.description}`);
                setLoading(false);
            });
            rzp.open();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to initiate payment",
            );
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                    Add Money to Wallet
                </h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Enter Amount
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                                ₹
                            </span>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="100"
                                className="w-full pl-8 pr-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 dark:bg-slate-700 dark:text-gray-100"
                                min="1"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        {[100, 500, 1000].map((preset) => (
                            <button
                                key={preset}
                                onClick={() => setAmount(preset.toString())}
                                className="py-2 px-4 border border-teal-500 text-teal-600 dark:text-teal-400 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                            >
                                ₹{preset}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3 p-4 border-2 border-teal-500 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                        <FaCreditCard className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        <div className="text-left">
                            <div className="font-medium text-gray-900 dark:text-gray-100">
                                Razorpay — Card / UPI / Net Banking
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                Credit/Debit Card, UPI, Google Pay, PhonePe, Net
                                Banking
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handlePayment}
                            disabled={loading}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-lg hover:from-teal-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <FaWallet className="w-5 h-5" />
                                    Pay ₹{amount || 0}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentGateway;
