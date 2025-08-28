
import React, { useState } from "react";
import { ProtectedAuthRoute } from "../components/ProtectedRoute";
import { Settings, PlusCircle, User, LogOut } from "lucide-react";
import AddDevice from "../lib/dashboard/AddDevice";
import Profiles from "../lib/dashboard/Profiles";
import SettingsPage from "../lib/dashboard/Settings";
import Status from "../lib/dashboard/Status";
import Link from "../lib/dashboard/Link";

export default function Dashboard() {
  const [dashboardState, setDashboardState] = useState<
    "status" | "addDevice" | "profiles" | "settings" | "link"
  >("status");
  const [selectedDevice, setSelectedDevice] = useState<{ parent_email: string; child_name: string } | null>(null);
  const [isConnectedStatus, setIsConnectedStatus] = useState<{ parentEmail: string; childName: string; status: string }[]>([]);
  const devices: string[] = []; // mock list, replace with real data later


  const renderContent = () => {
    switch (dashboardState) {
      case "addDevice":
        return <AddDevice setDashboardState={setDashboardState} />;
      case "profiles":
        return <Profiles />;
      case "settings":
        return <SettingsPage />;
      case "status":
        return <Status setDashboardState={setDashboardState} setSelectedDevice={setSelectedDevice} isConnectedStatus={isConnectedStatus} setIsConnectedStatus={setIsConnectedStatus} />;
      case "link":
        if (!selectedDevice) return <div>Select a device first</div>;
        return <Link device={selectedDevice} setDashboardState={setDashboardState} setIsConnectedStatus={setIsConnectedStatus} />;
      default:
        return <Status setDashboardState={setDashboardState} isConnectedStatus={isConnectedStatus} />;
    }
  };


  return (
    <ProtectedAuthRoute>
      <div className="flex flex-col h-screen bg-white text-gray-900">
        {/* Top Bar */}
        <header className="p-4 flex justify-between items-center border-b border-gray-200">
          {/* Left section: App title */}
          <h1 className="text-xl font-bold">Wiisper</h1>

          {/* Right section: sign out */}
          <div className="flex items-center space-x-3">

            <button
              onClick={() => {
                localStorage.removeItem("token");
                window.location.reload();
              }}
              className="p-1 text-gray-600 hover:text-red-600 transition"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Monitor Status Table */}
        <main className="flex-1 overflow-y-auto p-4">
          {renderContent()}
        </main>
        {/* Bottom Navigation */}
        <footer className="flex justify-around items-center border-t border-gray-200 p-2 bg-gray-50 px-6">
          <button
            className="flex flex-col items-center text-gray-600 hover:text-black"
            onClick={() => setDashboardState("settings")}
          >
            <Settings className="w-6 h-6" />
            <span className="text-xs">Settings</span>
          </button>
          <button
            className="flex flex-col items-center text-gray-600 hover:text-black"
            onClick={() => setDashboardState("addDevice")}
          >
            <PlusCircle className="w-6 h-6" />
            <span className="text-xs">Add</span>
          </button>
          <button
            className="flex flex-col items-center text-gray-600 hover:text-black"
            onClick={() => setDashboardState("profiles")}
          >
            <User className="w-6 h-6" />
            <span className="text-xs">Profile</span>
          </button>
        </footer>

        {/* Optional: log state whenever it changes */}
        {console.log("Current dashboardState:", dashboardState)}
      </div>
    </ProtectedAuthRoute>
  );
}
