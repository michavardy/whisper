// listener.js
import EventEmitter from "events";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import zookeeper from "node-zookeeper-client";
import kafka from "kafka-node"; // or kafkajs
import { Client as WhatsAppClient } from "whatsapp-web.js";
import { broadcast } from "./wsServer.js";

export default class Listener extends EventEmitter {
  constructor(email, name,  mongoApiUrl, zkConfig, kafkaConfig) {
    super();
    this.email = email;
    this.name = name;
    this.sessionId = null;
    this.mongoApiUrl = mongoApiUrl;

    // init whatsapp
    this.client = new WhatsAppClient();

    // init zookeeper
    this.zk = zookeeper.createClient(zkConfig.connectionString);

    // init kafka producer
    this.kafkaProducer = new kafka.Producer(new kafka.KafkaClient(kafkaConfig));

    this._setupEvents();
  }

  _setupEvents() {
    this.client.on("qr", (qr) => {
      broadcast({ type: "qr", data: qr, email: this.email, name: this.name });
    });

    this.client.on("ready", async () => {
      this.sessionId = uuidv4(); // generate a unique session
      await axios.post(`${this.mongoApiUrl}/session`, {
        userId: this.userId,
        deviceId: this.deviceId,
        sessionId: this.sessionId,
      });

      this._registerZookeeper();
      broadcast({ type: "status", data: "ready", email: this.email, name: this.name });
    });

    this.client.on("message", (msg) => {
      // broadcast via WS
      broadcast({ type: "message", data: msg, email: this.email, name: this.name });

      // publish to Kafka
      this.kafkaProducer.send([{ topic: "whatsapp_messages", messages: JSON.stringify(msg) }], (err, data) => {
        if (err) console.error("Kafka error", err);
      });
    });
  }

  start() {
    this.client.start();
    this.zk.connect();
  }

  _registerZookeeper() {
    const path = `/listeners/${this.email}_${this.name}`;
    const data = Buffer.from(JSON.stringify({ sessionId: this.sessionId, status: "ready" }));
    this.zk.create(
      path,
      data,
      zookeeper.CreateMode.EPHEMERAL,
      (err, createdPath) => {
        if (err) console.error("ZK register failed", err);
        else console.log("ZK node created", createdPath);
      }
    );
  }
}

