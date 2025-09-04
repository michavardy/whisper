"use client";

import React from "react";
import { QRCodeCanvas } from "qrcode.react";

interface LinkProps {
    device: { parent_email: string; child_name: string };
    setDashboardState: (state: "status" | "addDevice" | "profiles" | "settings" | "link") => void;
}

export default function Link({ device, setDashboardState }: LinkProps) {
    const [status, setStatus] = React.useState("Loading...");
    const [qr, setQR] = React.useState<string | null>(null);
    const token = localStorage.getItem("token");

    React.useEffect(() => {
        const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8083"; // fallback for dev
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
            console.log("connected to server");
            ws.send(JSON.stringify({
                action: "auth",
                token,
                email: device.parent_email,
            }))

            ws.send(
                JSON.stringify({
                    action: "getQR",
                    name: device.child_name,
                    email: device.parent_email,
                })
            );
        };

        ws.onmessage = (event) => {
            const parsed = JSON.parse(event.data);
            console.log(`received from server: ${JSON.stringify(parsed)}`);

            if (parsed?.action === "emitQR") {
                setQR(parsed.qr);
            }

            if (parsed?.action === "statusUpdate") {
                if (parsed.status === "open") {
                    setStatus("connected");
                    setDashboardState("status");
                } else if (parsed.status === "close") {
                    setStatus("disconnected");
                    setDashboardState("status");
                }
            }
        };

        ws.onclose = () => {
            console.log("web socket closed");
        };
    }, [device.child_name, device.parent_email, setDashboardState]);


    return (
        <div className="flex flex-col items-center mt-10">
            <h1 className="text-2xl font-semibold mb-6 text-gray-900 text-center">
                {status}
            </h1>
            {/* QR Code or Waiting Animation */}
            {qr ? (
                <QRCodeCanvas
                    value={qr}   // just the raw string payload
                    size={256}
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
    )
}