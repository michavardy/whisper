# Data Collector Design

## Overview
Bridge between WhatsApp (Baileys), WebSockets, and Kafka.  
- Web clients: get QR, connection status, messages.  
- WhatsApp: authenticated session, message stream.  
- Kafka: downstream message pipeline.  

## Components
### 1. WhatsApp Client (`waClient.js`)
- Wraps Baileys.  
- Auth via `useMultiFileAuthState`.  
- Emits QR codes, connection status, messages.  
- Sends creds to backend `/save_creds`.  
- Enriches messages with `{ parentEmail, childName }`.  

### 2. WebSocket Server (`webSocket.js`)
- Bridges WAClient ↔ clients.  
- Handles metadata (`parentEmail`, `childName`).  
- Broadcasts `{ qr, status, message }`.  

### 3. Kafka Client (`kafkaClient.js`)
- Wraps `kafkajs`.  
- Produces JSON messages to `whatsapp-messages`.  

### 4. Express Server (`server.js`)
- Hosts `/health`.  
- Runs WebSocket + WAClient.  

## Flow
1. **Setup**: client connects WS → sends metadata.  
2. **Auth**: WAClient generates QR → WS broadcasts → user scans → status `connected`.  
3. **Messages**: WAClient enriches msg → sends to Kafka → optional WS broadcast.  
4. **Disconnects**: WAClient retries unless logged out → WS updates clients.  

## Key Choices
- Separation: WAClient / WebSocket / Kafka decoupled.  
- Event-driven: `setQRHandler`, `setMessageHandler`, `onStatus`.  
- Resilient: persists auth, retries on disconnect.  

## Suggested architecture
- Start with clustered Node processes = number of CPU cores (e.g., 8-core machine → 8 processes).
- In each process, open N sockets (say 100–200 to start).
- Use a load balancer (sticky sessions) to distribute sockets across processes.
- Monitor CPU + memory. Increase N until latency or memory usage becomes too high.

# WebSocketObject Design
## attributes
id: uuid
parent_email: email
child_name: str
auth: null

## methods
