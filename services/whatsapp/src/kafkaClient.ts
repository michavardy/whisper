import { Kafka } from "kafkajs";
import type { Message, Producer } from "kafkajs"; // type-only import
import dotenv from 'dotenv';
dotenv.config();

export class KafkaClient {
  private kafka: Kafka;
  private producer: Producer;

  constructor(brokers: string[] = [process.env.KAFKA_BROKER || "kafka:9092"]) {
    this.kafka = new Kafka({
      brokers,
    });
    this.producer = this.kafka.producer();
  }

  async connect(): Promise<void> {
    await this.producer.connect();
  }

  async send(topic: string, message: Record<string, unknown>): Promise<void> {
    await this.producer.send({
      topic,
      messages: [{ value: JSON.stringify(message) } as Message],
    });
  }

  async disconnect(): Promise<void> {
    await this.producer.disconnect();
  }
}
