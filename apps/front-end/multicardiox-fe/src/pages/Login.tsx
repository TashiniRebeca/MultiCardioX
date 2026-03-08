import React, { useState } from "react";
import Navbar from "../components/NavBar";
import { User, Lock, UserCircle2 } from "lucide-react"; // Icons
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Import Navigation
import { API_BASE_URL } from "../config/config";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  // State to handle error messages (e.g., "Wrong Password")
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Login Attempt:", formData);
    // We will connect this to your Java Backend in the next step!
    try {
      // 1. Send Data to Java Backend
      // Note: We map 'username' to 'email' because your Backend expects an email to login
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        username: formData.username,
        password: formData.password,
      });

      // 2. Handle Success
      console.log("Backend Response:", response.data);

      if (response.data.role === "DOCTOR") {
        localStorage.setItem("username", formData.username);
        localStorage.setItem("userRole", "DOCTOR");
        navigate("/doctor-dashboard"); // Redirect to Doctor Dashboard
      } else {
        localStorage.setItem("username", formData.username);
        localStorage.setItem("userRole", "PATIENT");
        navigate("/patient-dashboard"); // Redirect to Patient Dashboard
      }
    } catch (err) {
      // 3. Handle Errors
      console.error("Login Error:", err);
      setError("Invalid Credentials. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navbar />

      {/* Main Container - Blue Background */}
      <div className="flex-1 bg-[#005f87] flex items-center justify-center px-4 relative">
        {/* Login Card Area */}
        <div className="flex flex-col md:flex-row items-center justify-center w-full max-w-5xl gap-10 md:gap-20">
          {/* --- LEFT SIDE: Branding Text --- */}
          <div className="text-center md:text-right text-white">
            <h1 className="text-4xl md:text-5xl font-medium mb-2">
              Multi-CardioX
            </h1>
            <p className="text-lg md:text-xl font-light opacity-90 tracking-wide">
              See More. Treat Better.
            </p>
          </div>

          {/* --- VERTICAL DIVIDER (Visible on Desktop only) --- */}
          <div className="hidden md:block h-64 w-px bg-white/40"></div>

          {/* --- RIGHT SIDE: Login Form --- */}
          <div className="w-full max-w-sm text-center">
            {/* Big User Icon at top */}
            <div className="flex justify-center mb-8">
              <UserCircle2
                className="text-white w-20 h-20 opacity-80"
                strokeWidth={1}
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Username Input */}
              <div className="relative flex items-end">
                <User className="text-white/70 w-6 h-6 mb-2 mr-3" />
                <div className="w-full">
                  <label className="block text-left text-white/70 text-sm mb-1 ml-1">
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full bg-transparent border-b border-white/40 text-white placeholder-transparent focus:outline-none focus:border-white transition-colors pb-1 text-lg"
                    placeholder="Username"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="relative flex items-end">
                <Lock className="text-white/70 w-6 h-6 mb-2 mr-3" />
                <div className="w-full">
                  <label className="block text-left text-white/70 text-sm mb-1 ml-1">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-transparent border-b border-white/40 text-white placeholder-transparent focus:outline-none focus:border-white transition-colors pb-1 text-lg"
                    placeholder="Password"
                  />
                </div>
              </div>

              {/* Error Message Display */}
              {error && (
                <p className="text-red-300 text-sm font-bold">{error}</p>
              )}

              {/* Login Button */}
              <div className="pt-6">
                <button
                  type="submit"
                  className="bg-[#00cba9] hover:bg-[#00b596] text-[#005f87] font-bold py-3 px-12 rounded-full shadow-lg transform hover:scale-105 transition-all duration-300 tracking-wider cursor-pointer"
                >
                  LOGIN
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div className="h-12 bg-[#FFFDD0]"></div>
    </div>
  );
};

export default Login;
