// wsServer.js
import { WebSocketServer } from "ws";

export function createWSServer(server, waClient) {
  const wss = new WebSocketServer({ noServer: true });

  // Handle HTTP -> WS upgrade
  server.on("upgrade", (request, socket, head) => {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  });

  // Handle new WS connections
  wss.on("connection", (ws) => {
    ws.once("message", (msg) => {
      try {
        const data = JSON.parse(msg.toString());
        if (data.type === "metadata") {
          waClient.setMetadata(data.parentEmail, data.childName);
        }
      } catch (err) {
        console.error("WS message error:", err);
      }
    });

    // Send initial status
    ws.send(JSON.stringify({
      qr: null,
      status: "disconnected",
      message: "Waiting for WhatsApp connection..."
    }));
  });

  // Helper to broadcast a consistent JSON structure
  const broadcast = ({ qr = null, status = "disconnected", message = "" }) => {
    const payload = { qr, status, message };
    wss.clients.forEach((ws) => {
      if (ws.readyState === 1) ws.send(JSON.stringify(payload));
    });
  };

  // Setup QR handler
  waClient.setQRHandler((qr) => {
    broadcast({ qr, status: qr ? "disconnected" : "connected" });
  });

  // Optional: listen for connection status from WAClient
  waClient.onStatusChange = (statusMsg) => {
    const status = statusMsg === "connected" ? "connected" : "disconnected";
    broadcast({ qr: null, status, message: statusMsg });
  };

  return { wss, broadcast };
}
