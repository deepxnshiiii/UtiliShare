import { useState, useEffect, useRef } from "react";
import { FaPaperPlane, FaTimes } from "react-icons/fa";
import api from "../services/api";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const Chat = ({ bookingId, onClose }) => {
    const { user } = useAuth();
    const [chat, setChat] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        loadChat();
    }, [bookingId]);

    useEffect(() => {
        scrollToBottom();
    }, [chat?.messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const loadChat = async () => {
        try {
            const { data } = await api.get(`/chats/booking/${bookingId}`);
            setChat(data.data);
            markAsRead(data.data._id);
        } catch (error) {
            toast.error("Failed to load chat");
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (chatId) => {
        try {
            await api.put(`/chats/${chatId}/read`);
        } catch (error) {
            console.error("Failed to mark as read");
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!message.trim()) return;

        setSending(true);
        try {
            const { data } = await api.post(`/chats/${chat._id}/message`, {
                message: message.trim(),
                messageType: "text",
            });
            setChat(data.data);
            setMessage("");
        } catch (error) {
            toast.error("Failed to send message");
        } finally {
            setSending(false);
        }
    };

    const getOtherParticipant = () => {
        return chat?.participants.find(
            (p) => p.user._id !== user._id
        )?.user;
    };

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-8">
                    <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="mt-4 text-gray-600 dark:text-gray-300">Loading chat...</p>
                </div>
            </div>
        );
    }

    const otherUser = getOtherParticipant();

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full h-[600px] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                        <img
                            src={otherUser?.avatar || "/default-avatar.png"}
                            alt={otherUser?.name}
                            className="w-10 h-10 rounded-full"
                        />
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                                {otherUser?.name}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {chat?.resource?.title}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                    >
                        <FaTimes className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {chat?.messages.length === 0 ? (
                        <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
                            No messages yet. Start the conversation!
                        </div>
                    ) : (
                        chat?.messages.map((msg, idx) => {
                            const isOwn = msg.sender._id === user._id;
                            return (
                                <div
                                    key={idx}
                                    className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[70%] ${
                                            isOwn
                                                ? "bg-teal-600 text-white"
                                                : "bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-gray-100"
                                        } rounded-2xl px-4 py-2`}
                                    >
                                        {!isOwn && (
                                            <p className="text-xs font-medium mb-1 opacity-70">
                                                {msg.sender.name}
                                            </p>
                                        )}
                                        <p className="break-words">{msg.message}</p>
                                        <p
                                            className={`text-xs mt-1 ${
                                                isOwn
                                                    ? "text-teal-100"
                                                    : "text-gray-500 dark:text-gray-400"
                                            }`}
                                        >
                                            {new Date(msg.createdAt).toLocaleTimeString([], {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form
                    onSubmit={sendMessage}
                    className="p-4 border-t border-gray-200 dark:border-slate-700"
                >
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 dark:bg-slate-700 dark:text-gray-100"
                            disabled={sending}
                        />
                        <button
                            type="submit"
                            disabled={sending || !message.trim()}
                            className="px-6 py-3 bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-lg hover:from-teal-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            <FaPaperPlane className="w-5 h-5" />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Chat;
