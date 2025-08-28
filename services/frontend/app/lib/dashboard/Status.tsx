"use client";

import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import type * as ApiTypes from "../api";
import { getDevices, deleteDevice, disconnectDevice } from "../api";
import { FaTrash, FaUnlink } from "react-icons/fa";

interface StatusProps {
  setDashboardState: (state: "status" | "addDevice" | "profiles" | "settings" | "link") => void;
  setSelectedDevice: (device: { parent_email: string; child_name: string }) => void;
  isConnectedStatus: boolean[];
  setIsConnectedStatus: (status: boolean[]) => void;
}

export default function Status({ setDashboardState, setSelectedDevice, isConnectedStatus, setIsConnectedStatus }: StatusProps) {
  const [devices, setDevices] = useState<ApiTypes.components["schemas"]["Device"][]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const data = await getDevices();
      setDevices(data);
      const defaultStatus = data.map((d: any) => ({
        parentEmail: d.parent_email,
        childName: d.child_name,
        status: d.status,
        activated: d.activated,
      }));
      setIsConnectedStatus(defaultStatus);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load devices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleDisconnect = async (device: ApiTypes.components["schemas"]["Device"]) => {
    console.log(`Disconnecting ${device.child_name}`);
    const toastId = toast.loading("disconnecting device...");
    try {
      await disconnectDevice(device.child_name, device.parent_email);
      toast.update(toastId, {
        render: "Device disconnected successfully",
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });
      fetchDevices();
    } catch (err: any) {
      console.error(err);
      toast.update(toastId, {
        render: err.message || "Failed to disconnect device",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  const handleDelete = async (device: ApiTypes.components["schemas"]["Device"]) => {
    if (!window.confirm(`Delete ${device.child_name}?`)) return;

    const toastId = toast.loading("Deleting device...");
    try {
      await deleteDevice(device.child_name, device.parent_email);
      toast.update(toastId, {
        render: "Device deleted successfully",
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });
      fetchDevices();
    } catch (err: any) {
      console.error(err);
      toast.update(toastId, {
        render: err.message || "Failed to delete device",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  if (loading) return <div className="text-center mt-20 text-gray-500">Loading devices...</div>;
  if (error) return <div className="text-center mt-20 text-red-500">{error}</div>;
  if (devices.length === 0) return <div className="text-center text-gray-400 mt-20">No devices to monitor</div>;

  return (
    <div className="flex justify-center mt-10">
      <ToastContainer position="top-right" />
      <table className="min-w-[300px] max-w-md bg-white rounded-lg text-sm text-left">
        <thead>
          <tr className="bg-gray-100 text-gray-700 uppercase text-xs tracking-wider">
            <th className="px-6 py-3">Account</th>
            <th className="px-6 py-3">Status</th>
            <th className="px-6 py-3">Activated</th>
            <th className="px-6 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {devices.map((device, idx) => {
            const disconnected = device.status?.toLowerCase() === "disconnected";
            const connected = device.status?.toLowerCase() === "connected";

            return (
              <tr key={idx} className="hover:bg-gray-50">
                <td className="px-6 py-3 text-gray-900">{device.child_name}</td>

                <td className={`px-6 py-3 ${disconnected ? "text-gray-400" : connected ? "text-green-600 font-semibold" : "text-grey-900"
                  }`}>
                  {device.status || "Online"}
                </td>

                <td className="px-6 py-3">
                  {device.activated ? (
                    <span className={`block truncate ${disconnected ? "text-gray-400" : "text-gray-900"}`}>
                      {new Date(device.activated).toLocaleString("en-GB", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  ) : (
                    <button
                      className="text-blue-600 hover:text-blue-800 transition underline"
                      onClick={() => {
                        setSelectedDevice({ child_name: device.child_name, parent_email: device.parent_email });
                        setDashboardState("link");
                      }}
                    >
                      LINK
                    </button>
                  )}
                </td>

                <td className="px-6 py-3 flex space-x-2">
                  {/* Disconnect button */}
                  <button
                    onClick={() => handleDisconnect(device)}
                    className="text-yellow-600 hover:text-yellow-800 transition p-1"
                    title="Disconnect Device"
                  >
                    <FaUnlink size={16} />
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={() => handleDelete(device)}
                    className="text-red-500 hover:text-red-700 transition p-1"
                    title="Delete Device"
                  >
                    <FaTrash size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
