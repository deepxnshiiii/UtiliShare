import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import PrivateRoute from "./components/routing/PrivateRoute";
import ScrollToTop from "./components/routing/ScrollToTop";
import FloatingChat from "./components/FloatingChat";
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/Dashboard";
import Resources from "./pages/resources/Resources";
import MyResources from "./pages/MyResources";
import ResourceDetail from "./pages/resources/ResourceDetail";
import CreateResource from "./pages/resources/CreateResource";
import Bookings from "./pages/Bookings";
import Profile from "./pages/Profile";
import Wallet from "./pages/Wallet";
import Emergency from "./pages/Emergency";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Impact from "./pages/Impact";
import About from "./pages/About";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import NotFound from "./pages/NotFound";
import "./App.css";

function App() {
    // Apply dark mode from localStorage on app mount
    useEffect(() => {
        const darkMode = localStorage.getItem("darkMode");
        if (darkMode === "true") {
            document.documentElement.classList.add("dark");
        } else {
            // Default to light mode for first visit or explicit light mode
            document.documentElement.classList.remove("dark");
            // Ensure localStorage is set to light mode if not already set
            if (!darkMode) {
                localStorage.setItem("darkMode", "false");
            }
        }
    }, []);

    return (
        <AuthProvider>
            <SocketProvider>
                <Router>
                    <ScrollToTop />
                    <div className="App">
                        <ToastContainer position="top-right" autoClose={4000} hideProgressBar={false} closeOnClick pauseOnHover />
                        <FloatingChat />
                        <Navbar />
                        <main className="main-content">
                            <Routes>
                                {/* Public Routes */}
                                <Route path="/" element={<Home />} />
                                <Route path="/login" element={<Login />} />
                                <Route
                                    path="/register"
                                    element={<Register />}
                                />
                                <Route
                                    path="/resources"
                                    element={<Resources />}
                                />
                                <Route
                                    path="/resources/:id"
                                    element={<ResourceDetail />}
                                />
                                <Route
                                    path="/emergency"
                                    element={<Emergency />}
                                />
                                <Route path="/impact" element={<Impact />} />
                                <Route path="/about" element={<About />} />
                                <Route path="/contact" element={<Contact />} />
                                <Route path="/faq" element={<FAQ />} />
                                <Route
                                    path="/privacy"
                                    element={<PrivacyPolicy />}
                                />
                                <Route
                                    path="/terms"
                                    element={<TermsOfService />}
                                />

                                {/* Private Routes */}
                                <Route
                                    path="/notifications"
                                    element={
                                        <PrivateRoute>
                                            <Notifications />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/settings"
                                    element={
                                        <PrivateRoute>
                                            <Settings />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/dashboard"
                                    element={
                                        <PrivateRoute>
                                            <Dashboard />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/resources/create"
                                    element={
                                        <PrivateRoute>
                                            <CreateResource />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/bookings"
                                    element={
                                        <PrivateRoute>
                                            <Bookings />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/profile"
                                    element={
                                        <PrivateRoute>
                                            <Profile />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/my-resources"
                                    element={
                                        <PrivateRoute>
                                            <MyResources />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/wallet"
                                    element={
                                        <PrivateRoute>
                                            <Wallet />
                                        </PrivateRoute>
                                    }
                                />

                                {/* 404 Not Found */}
                                <Route path="*" element={<NotFound />} />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </Router>
            </SocketProvider>
        </AuthProvider>
    );
}

export default App;
