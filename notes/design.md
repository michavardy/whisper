# node whatsapp server

## Object responsibilities

- providing qr code via baileys waclient
- connecting to whatsapp web via baileys and saving creds into mongodb
- staying connected and listening to all messages
- piping all messages into kafka

## all objects require the following arguments
- parent_email: key
- child_name: key
- object_id
- waclient
- kafka client

## methods

## attributes

## Design

