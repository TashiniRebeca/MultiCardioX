import React, { useState } from "react";
import {
  User,
  Lock,
  Mail,
  Eye,
  EyeOff,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/config";
import { useToast } from "../context/ToastContext";

type Tab = "login" | "signup";

/**
 * Functional component for handling user login and signup functionality.
 */
const Login = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>("login");

  // Login state
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [loginLoading, setLoginLoading] = useState(false);

  // Signup state
  const [signupData, setSignupData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/login`, loginData);
      const role: string = res.data.role;
      localStorage.setItem("username", loginData.username);
      localStorage.setItem("userRole", role);
      if (role === "DOCTOR") navigate("/doctor-dashboard");
      else navigate("/patient-dashboard");
      showToast("Welcome back!", "success", "Login Successful");
    } catch {
      showToast(
        "Invalid username or password. Please try again.",
        "error",
        "Login Failed",
      );
    } finally {
      setLoginLoading(false);
    }
  };

  // Signup handlers
  const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSignupData({ ...signupData, [e.target.name]: e.target.value });
  };

  const validateSignup = (): string | null => {
    if (!signupData.username.trim() || signupData.username.length < 3)
      return "Username must be at least 3 characters.";
    if (!signupData.email.trim() || !/\S+@\S+\.\S+/.test(signupData.email))
      return "Please enter a valid email address.";
    if (!signupData.password || signupData.password.length < 6)
      return "Password must be at least 6 characters.";
    if (signupData.password !== signupData.confirmPassword)
      return "Passwords do not match.";
    return null;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateSignup();
    if (err) {
      showToast(err, "warning", "Validation Error");
      return;
    }
    setSignupLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/auth/register`, {
        username: signupData.username.trim(),
        email: signupData.email.trim(),
        password: signupData.password,
      });
      setSignupSuccess(true);
      showToast(
        "Your account has been created successfully.",
        "success",
        "Welcome to MultiCardioX!",
      );
    } catch (err: unknown) {
      let msg = "Registration failed. Please try again.";
      if (axios.isAxiosError(err)) {
        msg = err.response?.data?.message ?? msg;
      }
      showToast(msg, "error", "Registration Failed");
    } finally {
      setSignupLoading(false);
    }
  };

  // Password strength
  const passwordStrength = (() => {
    const p = signupData.password;
    if (!p) return null;
    if (p.length < 6)
      return { label: "Too short", color: "bg-red-400", w: "w-1/4" };
    if (p.length < 8 || !/[0-9]/.test(p))
      return { label: "Weak", color: "bg-orange-400", w: "w-2/4" };
    if (!/[!@#$%^&*]/.test(p))
      return { label: "Medium", color: "bg-yellow-400", w: "w-3/4" };
    return { label: "Strong", color: "bg-green-500", w: "w-full" };
  })();

  // Success state (after signup)
  if (signupSuccess) {
    return (
      <div className="min-h-screen flex flex-col bg-[#005f87] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_50%,#00cba9,transparent_70%)]" />
        <div className="absolute top-6 left-6 z-50">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-full text-white/80 hover:text-white text-sm font-bold tracking-wide transition-all duration-300"
          >
            <ArrowLeft size={16} />
            Back to Home
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl p-10 shadow-xl text-center max-w-sm w-full">
            <div className="flex justify-center mb-5">
              <div className="bg-green-100 p-5 rounded-full">
                <CheckCircle size={48} className="text-green-500" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-[#005f87] mb-2">
              Account Created!
            </h2>
            <p className="text-gray-500 text-sm mb-5">
              Welcome, <strong>{signupData.username}</strong>! Your patient
              account is ready.
            </p>
            <button
              onClick={() => {
                setSignupSuccess(false);
                setTab("login");
                setSignupData({
                  username: "",
                  email: "",
                  password: "",
                  confirmPassword: "",
                });
              }}
              className="bg-[#005f87] text-white px-8 py-3 rounded-full font-bold hover:bg-[#004a6b] transition"
            >
              Go to Login →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#005f87] font-sans relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_30%,#00cba9,transparent_50%),radial-gradient(circle_at_80%_70%,#1a6fa0,transparent_50%)] pointer-events-none" />
      <div className="fixed top-4 left-4 z-[60] md:absolute md:top-6 md:left-6">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 px-4 py-2 bg-black/20 backdrop-blur-md md:bg-transparent hover:bg-white/10 rounded-full text-white/90 hover:text-white text-xs font-bold tracking-wide transition-all duration-300 border border-white/10"
        >
          <ArrowLeft size={14} />
          Back to Home
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-[#005f87] to-[#00cba9]" />

            <div className="p-8">
              <div className="flex bg-gray-100 rounded-2xl p-1 mb-8">
                {(["login", "signup"] as Tab[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTab(t);
                    }}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all duration-200
                      ${
                        tab === t
                          ? "bg-[#005f87] text-white shadow-md"
                          : "text-gray-400 hover:text-gray-600"
                      }`}
                  >
                    {t === "login" ? "Log In" : "Sign Up"}
                  </button>
                ))}
              </div>

              {/* Login Form */}
              {tab === "login" && (
                <div>
                  <div className="text-center mb-7">
                    <h1 className="text-2xl font-bold text-[#005f87]">
                      Welcome back
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">
                      Log in to your MultiCardioX account
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-5">
                    {/* Username */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Username
                      </label>
                      <div className="relative">
                        <User
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="text"
                          name="username"
                          value={loginData.username}
                          onChange={handleLoginChange}
                          placeholder="Your username"
                          className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:border-[#005f87] focus:outline-none transition"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="password"
                          name="password"
                          value={loginData.password}
                          onChange={handleLoginChange}
                          placeholder="Your password"
                          className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:border-[#005f87] focus:outline-none transition"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="w-full bg-[#005f87] text-white py-3.5 rounded-xl font-bold hover:bg-[#004a6b] transition disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {loginLoading ? (
                        <>
                          <svg
                            className="animate-spin h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            />
                          </svg>{" "}
                          Logging in…
                        </>
                      ) : (
                        "Log In"
                      )}
                    </button>
                  </form>

                  <p className="text-center text-sm text-gray-400 mt-6">
                    New patient?{" "}
                    <button
                      onClick={() => setTab("signup")}
                      className="text-[#005f87] font-bold hover:text-[#00cba9] transition"
                    >
                      Create an account
                    </button>
                  </p>
                </div>
              )}

              {/* Signup Form */}
              {tab === "signup" && (
                <div>
                  <div className="bg-[#00cba9]/10 border border-[#00cba9]/40 rounded-2xl px-4 py-3 mb-5 flex items-start gap-3">
                    <span className="text-[#00cba9] text-lg mt-0.5">🩺</span>
                    <div>
                      <p className="text-[#005f87] font-bold text-sm">
                        For Patients Only
                      </p>
                      <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">
                        This form creates a <strong>Patient</strong> account. If
                        you are a doctor, your account is created by the system
                        administrator — please use the
                        <button
                          onClick={() => setTab("login")}
                          className="text-[#005f87] font-bold underline underline-offset-2 ml-1 hover:text-[#00cba9]"
                        >
                          Log In
                        </button>{" "}
                        tab.
                      </p>
                    </div>
                  </div>

                  <div className="text-center mb-5">
                    <h1 className="text-2xl font-bold text-[#005f87]">
                      Create Patient Account
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">
                      Free · Takes less than a minute
                    </p>
                  </div>

                  <form onSubmit={handleSignup} className="space-y-4">
                    {/* Username */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Username
                      </label>
                      <div className="relative">
                        <User
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="text"
                          name="username"
                          value={signupData.username}
                          onChange={handleSignupChange}
                          placeholder="e.g. john_doe"
                          className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:border-[#005f87] focus:outline-none transition"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="email"
                          name="email"
                          value={signupData.email}
                          onChange={handleSignupChange}
                          placeholder="you@example.com"
                          className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:border-[#005f87] focus:outline-none transition"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type={showPass ? "text" : "password"}
                          name="password"
                          value={signupData.password}
                          onChange={handleSignupChange}
                          placeholder="Min. 6 characters"
                          className="w-full pl-10 pr-10 py-3 border-2 border-gray-200 rounded-xl text-sm focus:border-[#005f87] focus:outline-none transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass(!showPass)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {passwordStrength && (
                        <div className="mt-1.5">
                          <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${passwordStrength.color} ${passwordStrength.w}`}
                            />
                          </div>
                          <p
                            className={`text-xs mt-0.5 font-medium ${passwordStrength.label === "Strong" ? "text-green-500" : passwordStrength.label === "Medium" ? "text-yellow-500" : passwordStrength.label === "Weak" ? "text-orange-500" : "text-red-400"}`}
                          >
                            {passwordStrength.label}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type={showConfirm ? "text" : "password"}
                          name="confirmPassword"
                          value={signupData.confirmPassword}
                          onChange={handleSignupChange}
                          placeholder="Re-enter password"
                          className={`w-full pl-10 pr-10 py-3 border-2 rounded-xl text-sm focus:outline-none transition
                            ${
                              signupData.confirmPassword &&
                              signupData.confirmPassword !== signupData.password
                                ? "border-red-300 focus:border-red-400"
                                : "border-gray-200 focus:border-[#005f87]"
                            }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm(!showConfirm)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showConfirm ? (
                            <EyeOff size={15} />
                          ) : (
                            <Eye size={15} />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-gray-400 text-center pt-1">
                      🔒 Self-registered accounts are <strong>Patients</strong>{" "}
                      only. Doctors are added by admin.
                    </p>

                    <button
                      type="submit"
                      disabled={signupLoading}
                      className="w-full bg-[#00cba9] text-[#005f87] py-3.5 rounded-xl font-bold hover:bg-[#005f87] hover:text-white transition disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {signupLoading ? (
                        <>
                          <svg
                            className="animate-spin h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            />
                          </svg>{" "}
                          Creating account…
                        </>
                      ) : (
                        "Create My Account"
                      )}
                    </button>
                  </form>

                  <p className="text-center text-sm text-gray-400 mt-5">
                    Already have an account?{" "}
                    <button
                      onClick={() => setTab("login")}
                      className="text-[#005f87] font-bold hover:text-[#00cba9] transition"
                    >
                      Log in
                    </button>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="h-12" />
    </div>
  );
};

export default Login;
