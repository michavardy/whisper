# Access Kafka CLi
```bash
mishmish@orchard ~/projects/whisper (master) $ docker exec -it 4092e1eed818  sh

# list topics
$ kafka-topics.sh --bootstrap-server localhost:9092 --list

# messages in topic
kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic whatsapp_messages --from-beginning --timeout-ms 5000



```


# access mongosh
```bash
$ docker exec -it e55c291be69e sh
$ /bin/bash 
test> show dbs
use whatsApp
show collections
db.auth_data.find().pretty()
db["8d46d7e3-db38-442a-be5b-6eea64f84e04"].countDocuments()

```

dump to file

```bash
docker exec -it e55c291be69e mongoexport \
  --db whatsApp \
  --collection auth_data \
  --out /notes/auth_data.json \
  --jsonArray

  docker cp e55c291be69e:/notes/auth_data.json ./notes/auth_data.json
  ```

```js
  wiisper> db.Device.find({})
[
  {
    _id: ObjectId('68b8809e0dcc9dede956c5c3'),
    child_name: 'dana',
    child_age: 41,
    child_gender: 'female',
    inappropriate_content_prompt: 'Please monitor messages for inappropriate language, bullying, or sensitive content.\n' +
      'Notify the parent if any of the following patterns appear...',
    parent_email: 'danarachevsky@gmail.com',
    status: 'disconnected',
    initialized: ISODate('2025-09-03T17:53:18.768Z'),
    activated: null
  },
  {
    _id: ObjectId('68b883b40dcc9dede956c5c5'),
    child_name: 'micha',
    child_age: 38,
    child_gender: 'male',
    inappropriate_content_prompt: 'Please monitor messages for inappropriate language, bullying, or sensitive content.\n' +
      'Notify the parent if any of the following patterns appear...',
    parent_email: 'michavardy@gmail.com',
    status: 'open',
    initialized: ISODate('2025-09-03T18:06:27.911Z'),
    activated: null,
    auth_id: '19ae9032-d4f8-4aca-a51d-12abdb2f9b4d'
  },
  {
    _id: ObjectId('68b884130dcc9dede956c5c6'),
    child_name: 'dana',
    child_age: 41,
    child_gender: 'female',
    inappropriate_content_prompt: 'Please monitor messages for inappropriate language, bullying, or sensitive content.\n' +
      'Notify the parent if any of the following patterns appear...',
    parent_email: 'michavardy@gmail.com',
    status: 'open',
    initialized: ISODate('2025-09-03T18:08:03.069Z'),
    activated: null,
    auth_id: '8d46d7e3-db38-442a-be5b-6eea64f84e04'
  }
]
```