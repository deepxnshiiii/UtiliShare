import React, { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem("token"));

    // Set axios default authorization header
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            loadUser();
        } else {
            delete axios.defaults.headers.common["Authorization"];
            setLoading(false);
        }
    }, [token]);

    // Load user data
    const loadUser = async () => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/auth/me`
            );
            setUser(res.data.data);
        } catch (error) {
            console.error("Load user error:", error);
            logout();
        } finally {
            setLoading(false);
        }
    };

    // Register user
    const register = async (formData) => {
        try {
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/auth/register`,
                formData
            );
            const { token, user } = res.data;

            localStorage.setItem("token", token);
            setToken(token);
            setUser(user);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Registration failed",
            };
        }
    };

    // Login user
    const login = async (email, password) => {
        try {
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/auth/login`,
                {
                    email,
                    password,
                }
            );
            const { token, user } = res.data;

            localStorage.setItem("token", token);
            setToken(token);
            setUser(user);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Login failed",
            };
        }
    };

    // Logout user
    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
        delete axios.defaults.headers.common["Authorization"];
    };

    // Update user
    const updateUser = (userData) => {
        // If userData is passed directly, just update the user state
        setUser(userData);
    };

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
        register,
        login,
        logout,
        updateUser,
        loadUser,
    };

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
};

export default AuthContext;
