// waClient.js
import { makeWASocket, useMultiFileAuthState, DisconnectReason } from "baileys";
import P from "pino";
import qrcode from "qrcode";
import { KafkaClient } from "./kafkaClient.js";
import fetch from "node-fetch"; // if Node <18

const kafkaClient = new KafkaClient();

async function sendCredsToBackend(payload) {
  try {
    const res = await fetch("http://localhost:8000/save_creds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      console.error("Failed to save creds:", res.statusText);
    } else {
      console.log("Creds saved successfully");
    }
  } catch (err) {
    console.error("Error sending creds:", err);
  }
}

export class WAClient {
  constructor() {
    this.sock = null;        // Baileys socket
    this.state = null;       // Auth state
    this.saveCreds = null;   // Auth save function
    this.onQR = null;        // Callback for QR updates
    this.onMessage = null;   // Callback for incoming messages
    this.onStatus = () => {};    // Callback for status updates
    this.metadata = {parentEmail: null, childName: null};
  }

  // Initialize Baileys client
  async init() {
    const { state, saveCreds } = await useMultiFileAuthState("./auth_info");
    await kafkaClient.connect();
    this.onStatus("disconnected")
    this.state = state;
    this.saveCreds = saveCreds;
    this.sock = makeWASocket({
      auth: state,
      logger: P({ level: "info" }),
      getMessage: async (key) => ({ conversation: "message not found" }),
    });
    this.sock.ev.on("creds.update", saveCreds);
    
    // QR Handler
    this.sock.ev.on("connection.update", async (update) => {
      if (update.qr && this.onQR) {
        const qrDataUrl = await qrcode.toDataURL(update.qr);
        this.onQR(qrDataUrl);
      }
      if (update.connection === "open" && this.onQR) {
        console.log("Logged in!");
        const payload = {
          parent_email: this.metadata.parentEmail,
          child_name: this.metadata.childName,
          status: "connected",
          creds: this.state
        };
        await sendCredsToBackend(payload);
        this.onStatus("connected");
        this.onQR(null); // clear QR
      }

      // Optional: handle disconnects / reconnect logic
      if (update.connection === "close") {
        const reason = update.lastDisconnect?.error?.output?.statusCode;
        console.log("Disconnected. Reason:", reason);
        this.onStatus("disconnected");
        if (reason !== DisconnectReason.loggedOut) {
          console.log("Reconnecting...");
          this.init(); // auto-reconnect
        }
      }
    });

    // Listen for all incoming messages (including your own)
    this.sock.ev.on("messages.upsert", async (m) => {
      for (const msg of m.messages) {
        // Extract text or captions from media
        let text =
          msg.message?.conversation ||
          msg.message?.extendedTextMessage?.text ||
          msg.message?.imageMessage?.caption ||
          msg.message?.videoMessage?.caption ||
          msg.message?.documentMessage?.caption ||
          null;

        if (!text) continue; // nothing to log

        console.log("New message received:");
        const enrichedMsg = {
            ...msg,
            metadata: this.metadata,
            status: this.onStatus,
          };
      
        console.log("New message received with metadata:", enrichedMsg);
        await kafkaClient.send("whatsapp-messages", enrichedMsg);
      
        if (this.onMessage) this.onMessage(enrichedMsg);
      }
    });
  }

  // Set a callback to receive QR codes
  setQRHandler(callback) {
    this.onQR = callback;
  }

  // Set a callback for incoming messages
  setMessageHandler(callback) {
    this.onMessage = callback;
  }

  setMetadata(parentEmail, childName) {
    this.metadata = { parentEmail, childName };
  }

}
