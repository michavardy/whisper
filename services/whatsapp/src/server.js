import express from "express";
import cors from "cors";
import { WAClient } from "./waClient.js";
import { createWSServer } from "./webSocket.js";

const app = express();
app.use(cors());

const PORT = 3006;
const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

// Initialize WhatsApp client
const waClient = new WAClient();
await waClient.init();

// Initialize WebSocket server
const { wss, broadcast } = createWSServer(server, waClient);

// Health endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});
