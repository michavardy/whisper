## Dev
### Run
```docker-compose up```

### Kafka
docker ps
docker exec -it <kafka-container-id> kafka-topics.sh --list --bootstrap-server localhost:9092
docker exec -it <kafka-container-id> kafka-console-consumer.sh --topic <topic-name> --from-beginning --bootstrap-server localhost:9092