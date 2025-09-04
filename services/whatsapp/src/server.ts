import { WebSocketServer, WebSocket } from "ws";
import { v4 as uuidv4 } from "uuid";
import { MongoHelper } from "./mongoClient.ts";
import { KafkaClient } from "./kafkaClient.ts";
import { WhatsAppClient } from "./waClient.ts"
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

async function main() {
    dotenv.config();
    const JWT_SECRET = process.env.JWT_SECRET || "secret";
    const wss = new WebSocketServer({ port: 8083 })
    const mongoClient = new MongoHelper()
    const kafkaClient = new KafkaClient();
    await kafkaClient.connect()

    console.log(`starting web socket server on port 8083`)

    wss.on("connection", (ws: WebSocket) => {
        const authId = uuidv4();
        let authenticated = false;

        ws.on("message", (data) => {
            const msg = data.toString();
            const parsed = JSON.parse(msg);
            console.log(`recieved from client: ${JSON.stringify(parsed)}`)

            if (parsed.action === "health_check") {
                ws.send("ok")
            }

            if (parsed.action === "auth") {
                const token = parsed.token
                const email = parsed.email
                const name = parsed.name
                try {
                    const decoded = jwt.verify(token, JWT_SECRET) as { sub: string; exp: number };
                    authenticated = true
                    const userEmail = decoded.sub
                    ws.send(JSON.stringify({ status: "ok", message: "authenticated" }));
                    console.log(`✅ Authenticated user: ${userEmail}`);
                }
                catch (err) {
                    console.error(`Authentication Invalide: ${err}`)
                    ws.close(1008, "Invalid Authentication")
                }
                return
            }

            if (!authenticated) {
                ws.send(JSON.stringify({ error: "unauthorized" }))
                return
            }

            if (parsed.action === "getQR") {
                const name = parsed.name
                const email = parsed.email
                const whatsAppClient = new WhatsAppClient(ws, authId, name, email, mongoClient, kafkaClient)
            }
        })
    })
}

main()
