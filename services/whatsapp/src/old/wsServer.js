import WebSocket from "ws";

let wss;
const channels = {}; // { "parent_email_child_name": ws }

function init(server) {
  wss = new WebSocket.Server({ server });

  wss.on("connection", (ws) => {
    console.log("WS connected");

    // Expect client to register itself
    ws.on("message", (msg) => {
      try {
        const data = JSON.parse(msg.toString());
        if (data.type === "register") {
          const key = `${data.parent_email}_${data.child_name}`;
          channels[key] = ws;
          console.log("Registered WS channel:", key);
        }
      } catch (err) {
        console.error("WS message parse error:", err);
      }
    });

    ws.on("close", () => {
      // Remove ws from channels if disconnected
      for (const key in channels) {
        if (channels[key] === ws) delete channels[key];
      }
      console.log("WS disconnected, channel removed");
    });
  });
}

// Send message to specific channel
function sendToChannel(parent_email, child_name, message) {
  const key = `${parent_email}_${child_name}`;
  const ws = channels[key];
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}

// Optional: broadcast to all connected clients
function broadcast(msg) {
  if (!wss) return;
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(msg));
  });
}

export { init, broadcast, sendToChannel };
