"use client";

import React from "react";

interface LinkProps {
    device: { parent_email: string; child_name: string };
    setDashboardState: (state: "status" | "addDevice" | "profiles" | "settings" | "link") => void;
}

interface WSProps {
    onQR: (qr: string | null) => void;          // callback for QR code
    onStatus: (status: string) => void;         // callback for status updates
    parentEmail: string;                         // parent email
    childName: string;                           // child name
    setDashboardState: (state: "status" | "addDevice" | "profiles" | "settings" | "link") => void;
    setIsConnectedStatus: (status: { parentEmail: string; childName: string; status: string }[]) => void;
}

function WS({ onQR, onStatus, parentEmail, childName, setDashboardState, setIsConnectedStatus }: WSProps) {
    React.useEffect(() => {
        const ws = new WebSocket("ws://localhost:3006");

        ws.onopen = () => {
            console.log("WebSocket connected");
            onStatus("Connected to backend, waiting for QR...");
            ws.send(JSON.stringify({ type: "metadata", parentEmail, childName }));
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.qr) {
                    onQR(data.qr);
                    onStatus("Scan QR Code");
                }
                if (data.status == "connected") {
                    console.log("WhatsApp Connected ✅");
                    onQR(null);
                    setIsConnectedStatus(prev => [
                        ...prev,
                        { parentEmail: parentEmail, childName: childName, status: "connected" }
                    ]);
                    setDashboardState("status");
                }
                if (data.message) {
                    console.log("Message from WA:", data.message);
                    if (data.message === "connected") {
                        onQR(null);
                        setIsConnectedStatus(true);
                        setDashboardState("status");
                    }
                }
            } catch (err) {
                console.error("Invalid WS message:", err);
                onStatus("Error parsing message");
            }
        };

        ws.onerror = (err) => {
            console.error("WebSocket error:", err);
            onStatus("WebSocket error");
        };

        ws.onclose = () => {
            console.log("WebSocket closed");
        };

        return () => ws.close();
    }, [onQR, onStatus, parentEmail, childName]);

    return null;
}

export default function Link({ device, setDashboardState, setIsConnectedStatus }: LinkProps) {
    const [status, setStatus] = React.useState("Loading...");
    const [qr, setQR] = React.useState<string | null>(null);

    return (
        <div className="flex flex-col items-center mt-10">
            <h1 className="text-2xl font-semibold mb-6 text-gray-900 text-center">
                {status}
            </h1>

            <WS
                onQR={setQR}
                onStatus={setStatus}
                parentEmail={device.parent_email}
                childName={device.child_name}
                setDashboardState={setDashboardState}
                setIsConnectedStatus={setIsConnectedStatus}
            />

            {/* QR Code or Waiting Animation */}
            {qr ? (
                <img
                    src={qr}
                    alt="QR Code"
                    className="w-64 h-64 mb-6"
                />
            ) : (
                <div className="flex flex-col items-center mb-6">
                    {/* Spinner */}
                    <div className="w-16 h-16 border-4 border-blue-400 border-dashed rounded-full animate-spin mb-4" style={{ animationDuration: "3s" }}></div>
                    {/* Fun message */}
                    <p className="text-gray-700 text-center">
                        Hang tight! This might take a few seconds...
                    </p>
                </div>
            )}

            <button
                type="button"
                className="text-blue-600 hover:text-blue-800 transition underline"
                onClick={() => setDashboardState("status")}
            >
                Back
            </button>
        </div>
    );
}