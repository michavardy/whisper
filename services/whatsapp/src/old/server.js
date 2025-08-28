import { init, sendToChannel } from "./wsServer.js";
import Listener from "./listener.js";
import TemporaryWhatsAppClient from "./temporaryWhatsappClient.js";
import bodyParser from "body-parser";
import cors from "cors";
import express from "express";
import http from "http";

const app = express();
const server = http.createServer(app);

app.use(bodyParser.json());
app.use(cors());
app.use(express.json());

init(server);

// Start WhatsApp session endpoint
app.post("/start-whatsapp-session", async (req, res) => {
  const { parent_email, child_name, userId, deviceId } = req.body;

  const tempClient = new TemporaryWhatsAppClient();

  // Forward QR to frontend via dedicated channel
  tempClient.on("qr", (qrBase64) => {
    sendToChannel(parent_email, child_name, { type: "qr", data: qrBase64 });
  });

  tempClient.on("ready", () => {
    const listener = new Listener(
      userId,
      deviceId,
      "http://localhost:3006/api",
      { connectionString: "localhost:2181" },
      { kafkaHost: "localhost:9092" }
    );
    listener.start();

    tempClient.destroy();
    sendToChannel(parent_email, child_name, { type: "status", data: "connected" });
  });

  res.send({ ok: true, message: "WhatsApp session initializing" });
});

server.listen(3006, () => console.log("Server running on port 3006"));
