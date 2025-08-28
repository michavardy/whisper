// app/login/page.tsx
"use client";

import React from "react";
import { useNavigate } from "react-router";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { signInWithGoogle, loginParent } from "../lib/api";
import type * as ApiTypes from "../lib/types";
import { logEvent } from "../lib/logger";

export default function Login() {
  const [form, setForm] = React.useState<ApiTypes.components["schemas"]["ParentLogin"]>({
    email: "",
    password: "",
  });
  const [loading, setLoading] = React.useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Logging in...");
    logEvent("info", "Login attempt", { email: form.email });

    try {
      const response = await loginParent(form);

      if (response.status === "ok") {
        toast.update(toastId, {
          render: "Login successful!",
          type: "success",
          isLoading: false,
          autoClose: 3000,
        });

        // Save token
        localStorage.setItem("token", response.access_token);

        // Redirect
        navigate("/dashboard");
      } else {
        throw new Error("Invalid login response");
      }
    } catch (err) {
      console.error("Login failed", err);
      logEvent("error", "Login failed", { error: err, email: form.email });
      toast.update(toastId, {
        render: "Invalid email or password",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-800 flex flex-col items-center justify-center px-6">
      <ToastContainer position="top-right" />

      {/* Header */}
      <header className="absolute top-0 left-0 w-full p-4 sm:p-6 flex justify-center">
        <h1 className="text-2xl font-bold text-gray-900">Wiisper</h1>
      </header>

      {/* Login Card */}
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-lg p-8 mt-20">
        <h2 className="text-2xl font-bold mb-4 text-center">Welcome back</h2>
        <p className="text-gray-600 mb-6 text-center">
          Log in to monitor your child's WhatsApp safely
        </p>

        {/* OAuth Button */}
        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center py-2.5 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 mb-6 shadow-sm"
        >
          <img
            src="https://www.google.com/favicon.ico"
            alt="Google icon"
            className="w-5 h-5 mr-3"
          />
          Sign in with Google
        </button>

        <div className="relative flex py-2 items-center mb-6">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="flex-shrink mx-4 text-gray-400 text-sm">Or</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-blue-600 text-white font-bold py-2.5 px-4 rounded-lg transition duration-300 ${
              loading ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-700"
            }`}
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-500 text-sm">
          Don’t have an account?{" "}
          <a href="/registration" className="text-blue-600 hover:underline">
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
