"use client";

import React, { useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import type * as ApiTypes from "../api";
import { useAuth } from "../auth";
import { logEvent } from "../logger";
import defaultPrompt from "../../assets/default_inappropriate_content_prompt.txt?raw";
import { addDevice } from "../api";

interface AddDeviceProps {
  setDashboardState: (state: "status" | "addDevice" | "profiles" | "settings") => void;
}

export default function AddDevice({ setDashboardState }: AddDeviceProps) {
  const { token } = useAuth();

  const [form, setForm] = useState<ApiTypes.components["schemas"]["Device"]>({
    parent_email: "",
    child_name: "",
    child_age: 0,
    child_gender: "",
    inappropriate_content_prompt: defaultPrompt || "",
    status: "disconnected",
    initialized: new Date(),
    activated: null,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const toastId = toast.loading("Adding device...");
    logEvent("info", "AddDevice submit", { child_name: form.child_name });

    try {
      const response = await addDevice(form);

      if (response.status !== "ok") {
        throw new Error("Failed to add device");
      }

      // Reset form and update dashboard state
      setForm({
        parent_email: "",
        child_name: "",
        child_age: 0,
        child_gender: "",
        inappropriate_content_prompt: defaultPrompt || "",
        status: "disconnected",
        initialized: new Date(),
        activated: null,
      });

      setDashboardState("status");

      toast.update(toastId, {
        render: "Device added successfully!",
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });
    } catch (err: any) {
      console.error(err);
      toast.update(toastId, {
        render: err.message || "Failed to add device",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-xl shadow-md border border-gray-100">
      <ToastContainer position="top-right" />
      <h1 className="text-2xl font-semibold mb-6 text-gray-900">Add New Device</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="parent_email"
          type="email"
          placeholder="Parent Email"
          value={form.parent_email}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <input
          name="child_name"
          type="text"
          placeholder="Child Name"
          value={form.child_name}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <input
          name="child_age"
          type="number"
          placeholder="Child Age"
          value={form.child_age || ""}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <select
          name="child_gender"
          value={form.child_gender}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <textarea
          name="inappropriate_content_prompt"
          placeholder="Inappropriate content prompt"
          value={form.inappropriate_content_prompt}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm text-gray-500 resize-none min-h-[100px] max-h-[160px] leading-relaxed"
          rows={3}
        />
        <div className="flex justify-start gap-3 mt-4">
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Adding..." : "Add Device"}
          </button>

          <button
            type="button"
            className="px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition"
            onClick={() => setDashboardState("status")}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
