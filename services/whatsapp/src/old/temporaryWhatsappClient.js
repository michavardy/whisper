import { Client } from "whatsapp-web.js";
import qrcode from "qrcode";
import EventEmitter from "events";

class TemporaryWhatsappClient extends EventEmitter {
  constructor() {
    super();

    this.client = new Client({
      puppeteer: { headless: true }
    });

    this.client.on("qr", async (qr) => {
      try {
        // Convert QR string into base64 image data
        const qrImage = await qrcode.toDataURL(qr);
        // Emit event so server.js can forward it
        this.emit("qr", qrImage);
      } catch (err) {
        console.error("Error generating QR:", err);
      }
    });

    this.client.on("ready", () => {
      this.emit("ready");
    });

    this.client.on("disconnected", () => {
      this.emit("disconnected");
    });

    this.client.initialize();
  }
}

export default TemporaryWhatsappClient;
