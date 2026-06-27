import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Create axios instance with base configuration
const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        "Content-Type": "application/json",
    },
});

// Add token to requests automatically
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

// Handle response errors globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    },
);

// Auth API
export const authAPI = {
    register: (data) => api.post("/auth/register", data),
    login: (data) => api.post("/auth/login", data),
    getMe: () => api.get("/auth/me"),
    updateDetails: (data) => api.put("/auth/update", data),
    updatePassword: (data) => api.put("/auth/update-password", data),
};

// Resources API
export const resourcesAPI = {
    getAll: (params) => api.get("/resources", { params }),
    getById: (id) => api.get(`/resources/${id}`),
    create: (data) => api.post("/resources", data),
    update: (id, data) => api.put(`/resources/${id}`, data),
    delete: (id) => api.delete(`/resources/${id}`),
    getMy: () => api.get("/resources/my"),
    uploadImages: (id, formData) => {
        return api.post(`/resources/${id}/images`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    },
};

// Bookings API
export const bookingsAPI = {
    getAll: () => api.get("/bookings"),
    getById: (id) => api.get(`/bookings/${id}`),
    create: (data) => api.post("/bookings", data),
    getMy: () => api.get("/bookings/my"),
    accept: (id) => api.put(`/bookings/${id}/accept`),
    reject: (id, data) => api.put(`/bookings/${id}/reject`, data),
    start: (id) => api.put(`/bookings/${id}/start`),
    complete: (id) => api.put(`/bookings/${id}/complete`),
    cancel: (id, data) => api.put(`/bookings/${id}/cancel`, data),
    requestExtension: (id, data) => api.post(`/bookings/${id}/request-extension`, data),
    respondToExtension: (id, approve) => api.put(`/bookings/${id}/extension-response`, { approve }),
    notifyEarlyReturn: (id, message) => api.post(`/bookings/${id}/early-return`, { message }),
};

// Wallet API
export const walletAPI = {
    get: () => api.get("/wallet"),
    credit: (data) => api.post("/wallet/credit", data),
    getTransactions: () => api.get("/wallet/transactions"),
};

// Reviews API
export const reviewsAPI = {
    create: (data) => api.post("/reviews", data),
    getByResource: (resourceId) => api.get(`/reviews/resource/${resourceId}`),
    getByUser: (userId) => api.get(`/reviews/user/${userId}`),
};

// Notifications API
export const notificationsAPI = {
    getAll: () => api.get("/notifications"),
    markRead: (id) => api.put(`/notifications/${id}/read`),
    markAllRead: () => api.put("/notifications/read-all"),
    getUnreadCount: () => api.get("/notifications/unread-count"),
};

// Emergency API
export const emergencyAPI = {
    create: (data) => api.post("/emergency", data),
    getAll: () => api.get("/emergency"),
    getMy: () => api.get("/emergency/my"),
    respond: (id, data) => api.post(`/emergency/${id}/respond`, data),
    acceptResponse: (id, responseId) => api.put(`/emergency/${id}/accept/${responseId}`),
    resolve: (id) => api.put(`/emergency/${id}/resolve`),
};

// Groups API
export const groupsAPI = {
    getAll: () => api.get("/groups"),
    getById: (id) => api.get(`/groups/${id}`),
    create: (data) => api.post("/groups", data),
    join: (id) => api.post(`/groups/${id}/join`),
    leave: (id) => api.post(`/groups/${id}/leave`),
};

// Sustainability API
export const sustainabilityAPI = {
    getStats: () => api.get("/sustainability/my-stats"),
    getLeaderboard: () => api.get("/sustainability/leaderboard"),
};

// Disputes API
export const disputesAPI = {
    create: (data) => api.post("/disputes", data),
    getById: (id) => api.get(`/disputes/${id}`),
    addEvidence: (id, data) => api.post(`/disputes/${id}/evidence`, data),
    resolve: (id, data) => api.put(`/disputes/${id}/resolve`, data),
};

// Damage Reports API
export const damageReportsAPI = {
    create: (data) => api.post("/damage-reports", data),
    getById: (id) => api.get(`/damage-reports/${id}`),
    acknowledge: (id, data) =>
        api.put(`/damage-reports/${id}/acknowledge`, data),
    resolve: (id, data) => api.put(`/damage-reports/${id}/resolve`, data),
};

// Repairs API
export const repairsAPI = {
    create: (data) => api.post("/repairs", data),
    getAll: () => api.get("/repairs"),
    submitQuote: (id, data) => api.post(`/repairs/${id}/quote`, data),
    acceptQuote: (id, quoteId) =>
        api.put(`/repairs/${id}/accept-quote/${quoteId}`),
    complete: (id) => api.put(`/repairs/${id}/complete`),
};

export default api;
