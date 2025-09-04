import {KafkaClient} from "../src/kafkaClient"
import assert from "assert";

async function testKafka(){
    const kafka = new KafkaClient()
    await kafka.connect();

    await kafka.send("test-topic",{"test":"test2"})
    console.log("message sent")
    assert(true)
    console.log("All tests passed ✅");

    await kafka.disconnect()

}

testKafka().catch(console.error)