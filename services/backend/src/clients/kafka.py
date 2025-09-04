from confluent_kafka import Consumer, Producer, KafkaError
from datetime import datetime
import sys
import json
from pathlib import Path
import os
sys.path.append(str(Path.cwd()))
from src.logging import get_logger
from dotenv import load_dotenv
load_dotenv()

logger = get_logger("backend-api")
BROKER = os.getenv("KAFKA_BROKER", "kafka:9092")
RAW_TOPIC = "whatsapp-messages"
GROUP_ID = "backend6"

class KafkaCleanerClient:
    def __init__(self, broker: str, raw_topic: str):
        self.broker = BROKER
        self.raw_topic = RAW_TOPIC
        self.consumer = None
        self.producer = None
        self.connect()

    def connect(self):
        """Initialize Kafka consumer and producer."""
        # --- Setup Consumer ---
        self.consumer = Consumer({
            'bootstrap.servers': self.broker,
            'group.id': GROUP_ID,
            'auto.offset.reset': 'earliest',  # start from beginning if no offsets stored
            'enable.auto.commit': False       # we'll manually commit after processing
        })
        self.consumer.subscribe([self.raw_topic])
        logger.info(f"Kafka consumer connected and subscribed to {self.raw_topic}")

    def consume_messages(self) -> list[dict]:
        messages = []
        logger.info(f"Starting to consume messages from {self.raw_topic}...")

        while True:
            msg = self.consumer.poll(timeout=10)

            if msg is None:
                # No new message received in this poll interval
                break
            elif msg.error():
                if msg.error().code() == KafkaError._PARTITION_EOF:
                    # End of partition, not an actual error
                    continue
                else:
                    logger.error(f"Kafka error: {msg.error()}")
                    continue
                
            try:
                # Decode message value (assuming it's JSON)
                message_value = msg.value().decode('utf-8')
                messages.append(json.loads(message_value))
            except Exception as e:
                logger.error(f"Failed to decode message: {e}")

        logger.info(f"Consumed {len(messages)} messages from {self.raw_topic}.")
        return messages
    
    def format_messages(self, messages: list[dict]) -> dict:

        data = []
        for message in messages:
            data.append({
                "parent_email":message.get("metadata").get("parentEmail"),
                "child_name":message.get("metadata").get("childName"),
                "remote_Jid":message.get("key").get("remoteJid"),
                "from_me":message.get("key").get("fromMe"),
                "message_time_stamp":message.get("messageTimestamp"),
                "push_name":message.get("pushName"),
                "broadcast":message.get("broadcast"),
                "message":message.get("message").get("conversation")
            })
        return data
                
    def run(self) -> dict:
        raw_messages = self.consume_messages()
        data = self.format_messages(raw_messages)
        return data

    def close(self):
        self.consumer.commit(asynchronous=False)
        logger.info("Final offsets committed before shutdown.")
        self.consumer.close()
        logger.info("Kafka consumer closed.")

if __name__ == "__main__":
    kafka_client = KafkaCleanerClient(BROKER, RAW_TOPIC)
    data = kafka_client.run()
    kafka_client.close()
    breakpoint()
    #print("\n".join([word for word in data[-3]['message'][::-1].split("\n") if word][::-1]))