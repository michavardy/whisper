import { v4 as uuidv4 } from "uuid";
import type { WebSocket } from "ws"
import type { MongoHelper } from "./mongoClient.ts";
import type { KafkaClient } from "./kafkaClient.ts";
import makeWASocket, { DisconnectReason } from "@whiskeysockets/baileys";
import MAIN_LOGGER from "@whiskeysockets/baileys/lib/Utils/logger.js";
import { useMongoAuthState } from "./MongoAuth.ts";
import type { Boom } from "@hapi/boom";

const logger = MAIN_LOGGER.child({});
const RETRY_DELAY = 1000
const MAX_RETRIES = 5

export class WhatsAppClient {
    private ws: WebSocket;
    private authID: string;
    private name: string;
    private email: string;
    private mongoClient: MongoHelper;
    private kafkaClient: KafkaClient
    public qr?: string; // expose QR here

    constructor(
        ws: WebSocket,
        authID: string,
        name: string,
        email: string,
        mongoClient: MongoHelper,
        kafkaClient: KafkaClient,
    ) {
        this.ws = ws
        this.authID = authID
        this.name = name
        this.email = email
        this.mongoClient = mongoClient
        this.kafkaClient = kafkaClient
        void this.connect()
    }

    private async connect() {
        const { state, saveCreds } = await useMongoAuthState(this.name, this.authID);
        const { creds } = state;
        let retries = 0
        const sock = makeWASocket({
            auth: state,
            logger,
            printQRInTerminal: false, // handle QR manually
        });
        sock.ev.on("creds.update", () => { saveCreds() })
        sock.ev.on("connection.update", async (update) => {
            const { connection, lastDisconnect, qr } = update;

            if (qr) {
                this.qr = qr
                this.ws.send(JSON.stringify({ user: `${this.email}-${this.name}`, action: "emitQR", qr }))
            }
            if (connection === "open") {
                console.log(`connection open: ${this.email}-${this.name}`)
                this.ws.send(JSON.stringify({ action: "statusUpdate", "status": connection }))
                const mongo = this.mongoClient
                await mongo.connect("wiisper", "Device")
                await mongo.updateDeviceStatusAndAuthID(this.name, this.email, "open", this.authID)
                await mongo.cleanAuthDocs("whatsApp")
                await mongo.close()

            }
            if (connection === "close") {
                let reason: number | undefined;
                if (lastDisconnect?.error && "output" in lastDisconnect.error) {
                    reason = (lastDisconnect.error as Boom).output.statusCode;
                }

                const errorMessage = lastDisconnect?.error?.message || "unknown";
                console.log(`❌ Connection closed: ${errorMessage} (${reason ?? "no statusCode"})`);

                // Decide retry strategy
                const isStreamError =
                    errorMessage.includes("Stream Errored") ||
                    (reason && reason >= 500); // e.g. 503

                if (reason === DisconnectReason.loggedOut) {
                    console.log("⚠️ Logged out. Please delete auth data and scan QR again.");
                } else if (
                    reason === DisconnectReason.restartRequired ||
                    isStreamError ||
                    !reason
                ) {
                    if (retries < MAX_RETRIES) {
                        retries++;
                        const delay = RETRY_DELAY * retries; // simple backoff
                        console.log(
                            `🔄 Recoverable error, reconnecting in ${delay / 1000}s... (attempt ${retries}/${MAX_RETRIES})`
                        );
                        setTimeout(() => void this.connect(), delay);
                    } else {
                        console.log("⚠️ Max retries reached. Giving up.");
                    }
                } else {
                    console.log("⚠️ Non-recoverable error, not retrying.");
                }
            }
        })
        sock.ev.on("messages.upsert", (m) => {
            const simplified = m.messages.map(msg => ({
                sender: msg.key.fromMe ? this.email + "-" + this.name : msg.pushName || "unknown",
                fromMe: msg.key.fromMe,
                remoteJid: msg.key.remoteJid,
                messageId: msg.key.id,
                timestamp: msg.messageTimestamp,
                type: msg.message?.protocolMessage?.type || "text",
                text: msg.message?.conversation || null
            }));

            // send to Kafka
            console.log("📩 New message:", JSON.stringify(simplified));

            // safe async call
            (async () => {
                try {
                    await this.kafkaClient.send("whatsapp_messages", {
                        child_name: this.name,
                        parent_email: this.email,
                        auth_id: this.authID,
                        message: simplified
                    });
                    console.log("✅ Sent to Kafka");
                } catch (err) {
                    console.error("❌ Failed to send to Kafka:", err);
                }
            })();
        });

    }

}