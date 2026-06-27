import { useState, useEffect, useRef } from "react";
import { FaComments, FaTimes, FaPaperPlane, FaChevronDown, FaChevronUp, FaChevronLeft } from "react-icons/fa";
import api from "../services/api";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const FloatingChat = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [chats, setChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [message, setMessage] = useState("");
    const [unreadCount, setUnreadCount] = useState(0);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (user && isOpen) {
            loadChats();
        }
    }, [user, isOpen]);

    useEffect(() => {
        scrollToBottom();
    }, [activeChat?.messages]);

    useEffect(() => {
        // Calculate unread messages
        if (chats.length > 0) {
            const unread = chats.reduce((count, chat) => {
                const userParticipant = chat.participants.find(p => p.user._id === user?._id);
                const unreadMessages = chat.messages.filter(
                    msg => msg.sender._id !== user?._id && !msg.isRead
                ).length;
                return count + unreadMessages;
            }, 0);
            setUnreadCount(unread);
        }
    }, [chats, user]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const loadChats = async () => {
        try {
            const { data } = await api.get("/chats/my");
            setChats(data.data);
        } catch (error) {
            console.error("Failed to load chats");
        }
    };

    const openChat = async (chat) => {
        setActiveChat(chat);
        setIsMinimized(false);
        
        // Mark as read
        try {
            await api.put(`/chats/${chat._id}/read`);
            loadChats();
        } catch (error) {
            console.error("Failed to mark as read");
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!message.trim() || !activeChat) return;

        try {
            const { data } = await api.post(`/chats/${activeChat._id}/message`, {
                message: message.trim(),
                messageType: "text",
            });
            setActiveChat(data.data);
            setMessage("");
            loadChats();
        } catch (error) {
            toast.error("Failed to send message");
        }
    };

    const getOtherParticipant = (chat) => {
        return chat.participants.find(p => p.user._id !== user?._id)?.user;
    };

    if (!user) return null;

    return (
        <>
            {/* Floating Chat Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-full shadow-2xl hover:shadow-3xl hover:scale-110 transition-all duration-300 flex items-center justify-center z-50"
                >
                    <FaComments className="w-7 h-7" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                            {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                    )}
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className={`fixed bottom-6 right-6 w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl z-50 flex flex-col transition-all duration-300 ${
                    isMinimized ? "h-16" : "h-[600px]"
                }`}>
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700 bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-t-2xl">
                        <div className="flex items-center gap-2">
                            {activeChat && (
                                <button
                                    onClick={() => setActiveChat(null)}
                                    className="p-1 hover:bg-white/20 rounded transition-colors"
                                >
                                    <FaChevronLeft className="w-4 h-4" />
                                </button>
                            )}
                            <FaComments className="w-5 h-5" />
                            <h3 className="font-semibold">
                                {activeChat ? getOtherParticipant(activeChat)?.name : "Messages"}
                            </h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setIsMinimized(!isMinimized)}
                                className="p-1 hover:bg-white/20 rounded transition-colors"
                            >
                                {isMinimized ? <FaChevronUp className="w-4 h-4" /> : <FaChevronDown className="w-4 h-4" />}
                            </button>
                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                    setActiveChat(null);
                                    setIsMinimized(false);
                                }}
                                className="p-1 hover:bg-white/20 rounded transition-colors"
                            >
                                <FaTimes className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {!isMinimized && (
                        <>
                            {/* Chat List or Active Chat */}
                            {!activeChat ? (
                                <div className="flex-1 overflow-y-auto">
                                    {chats.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400 p-4">
                                            <FaComments className="w-16 h-16 mb-4 opacity-50" />
                                            <p className="text-center">No conversations yet</p>
                                            <p className="text-sm text-center mt-2">Start chatting when you have active bookings</p>
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-200 dark:divide-slate-700">
                                            {chats.map((chat) => {
                                                const otherUser = getOtherParticipant(chat);
                                                const lastMessage = chat.messages[chat.messages.length - 1];
                                                const unreadMessages = chat.messages.filter(
                                                    msg => msg.sender._id !== user._id && !msg.isRead
                                                ).length;

                                                return (
                                                    <button
                                                        key={chat._id}
                                                        onClick={() => openChat(chat)}
                                                        className="w-full p-4 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-left"
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <img
                                                                src={otherUser?.avatar || "/default-avatar.png"}
                                                                alt={otherUser?.name}
                                                                className="w-12 h-12 rounded-full"
                                                            />
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                                                                        {otherUser?.name}
                                                                    </h4>
                                                                    {unreadMessages > 0 && (
                                                                        <span className="w-5 h-5 bg-teal-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                                                            {unreadMessages}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                                                    {chat.resource?.title}
                                                                </p>
                                                                {lastMessage && (
                                                                    <p className="text-xs text-gray-500 dark:text-gray-500 truncate mt-1">
                                                                        {lastMessage.message}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <>
                                    {/* Messages */}
                                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-slate-900">
                                        {activeChat.messages.length === 0 ? (
                                            <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
                                                No messages yet. Start the conversation!
                                            </div>
                                        ) : (
                                            activeChat.messages.map((msg, idx) => {
                                                const isOwn = msg.sender._id === user._id;
                                                return (
                                                    <div
                                                        key={idx}
                                                        className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                                                    >
                                                        <div
                                                            className={`max-w-[75%] ${
                                                                isOwn
                                                                    ? "bg-teal-600 text-white"
                                                                    : "bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100"
                                                            } rounded-2xl px-4 py-2 shadow-sm`}
                                                        >
                                                            <p className="break-words text-sm">{msg.message}</p>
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
                                        className="p-3 border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                                    >
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={message}
                                                onChange={(e) => setMessage(e.target.value)}
                                                placeholder="Type a message..."
                                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-full focus:ring-2 focus:ring-teal-500 dark:bg-slate-700 dark:text-gray-100 text-sm"
                                            />
                                            <button
                                                type="submit"
                                                disabled={!message.trim()}
                                                className="w-10 h-10 bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-full hover:from-teal-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                            >
                                                <FaPaperPlane className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </form>
                                </>
                            )}
                        </>
                    )}
                </div>
            )}
        </>
    );
};

export default FloatingChat;
