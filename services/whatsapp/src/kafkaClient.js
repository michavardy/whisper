// kafkaClient.js
import { Kafka } from "kafkajs";

export class KafkaClient {
  constructor(brokers = ["localhost:9092"]) {
    this.kafka = new Kafka({ clientId: "wa-client", brokers });
    this.producer = this.kafka.producer();
  }

  async connect() {
    await this.producer.connect();
  }

  async send(topic, message) {
    await this.producer.send({
      topic,
      messages: [{ value: JSON.stringify(message) }],
    });
  }

  async disconnect() {
    await this.producer.disconnect();
  }
}
