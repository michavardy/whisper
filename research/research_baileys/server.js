import express from "express";
import cors from "cors";
import { WebSocketServer } from "ws";
import { WAClient } from "./waClient.js";

const app = express();
const PORT = 3012;
app.use(cors());

const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

const wss = new WebSocketServer({ noServer: true });
server.on("upgrade", (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit("connection", ws, request);
  });
});

const waClient = new WAClient();
await waClient.init();

wss.on("connection", (ws, req) => {
    ws.once("message", (msg) => {
      try {
        const data = JSON.parse(msg.toString());
        if (data.type === "metadata") {
          waClient.setMetadata(data.parentEmail, data.childName);
          // do NOT log
        }
      } catch (err) {
        console.error(err);
      }
    });
  });

function broadcastQR(qrDataUrl) {
  wss.clients.forEach((ws) => {
    if (ws.readyState === 1) ws.send(JSON.stringify({ qr: qrDataUrl }));
  });
}

waClient.setQRHandler((qr) => broadcastQR(qr));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});


