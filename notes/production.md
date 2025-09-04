# Todo

## Phase 1: Core
- [x] fix broken containers
- reroute all networking to internal 
- add traefic service for reverse proxy
- update docker-compose to support multiple profiles (dev, prod)
- Domain + DNS: 
- Manually Push to Hetzner

## Phase 2: Beta
- Security Checklist V1
    - TLS
    - Closed Ports
    - envs
    - passwords
- backup databases - S3 or Hetzner Volumes
- add empty AI service
- add empty payment service not connected yet


## Phase 3: Infra Hardening
- Centrilize Logging: Health Checks
- CI/CD Pipeline
- automate using terraform
- Security Checklist V2
    - DB Hardening
    - Network: rate limiting, DDoS Protection middlewares
    - CORS hardening
    - Headers: HSTS, CSP (tighten for React), X-Frame-Options, X-Content-Type-Options.
    - Auth: RBAC
    - Egress: allow list to LLM endpoints

## Phase 4: Feature Work
- write AI service
- Write payment service
- Secureity Checklist V3:
    - Password management
    - Image Scanners
    - Data encryption
    - Audit

## Phase 5: Fine Tuning
- change frontend SSR to CSR without breaking react-router
    - build script
        - currently build react router build
        - for csr only build/client is needed
    - start script
        - chagne to start serve -s build/client
        - no nodejs server is required
    - dockerfile
        - reduce complexity
        - only need serve -s build/client
    - dependencies
        - remove react-router/node and react-router/serve
        - replace with react-router and react-router-dom
    - routing
        - replace static router (SSR) with browswer based routing browserrouter




# Production

I have a docker compose app of 3 custom services and 3 docker services

## Services

- Rest API (python)
- Front End (react)
- Whatsapp Web Socket (Node)
- Mongo DB
- Kafka
- graphana
- smtp server (mailhog)

## Networking

currently in dev they are all networked to localhost

### Networks
- kafka broker localhost: localhost:9092
- whatsapp web socket: localhost:8083
- kafka producer: localhost:9092
- mongodb: localhost:27017
- frontend api: 127.0.0.1:8000


### Dev Workflow requirments

- run local dev servers in hot sync mode 
- run local docker compose for all additional services that are not in dev
- from local dev server to connect to docker compose network 

### Prod Workflow requirments

- only expose frontend https  **important**
- the rest of the endpoints must be internal docker-compose networking without exposing ports **important**
- one day move to kubernetes

#### Network and Architecture Questions

- what networking architecture do you propose that will allow both dev and prod workflows?
- should I make different docker-compose? (I would prefer not to)

### Build Requirments

- there must be a prod build mechanism that will buld the project and pack it
- cloud infrustructure should be decided where to put it and how to update it
- there should be a versioning system and a dev and prod environment in the cloud
- how to backup both mongo and kafka databases so I won't loose data

### Monitoring requirments

- there must be a centralized logs
- there should be a way to dump databases for inspection

### CICD requirements

- there should be a mechanism that will automate my cicd build of the project and automatically push new version of dev to cloud
- there should be a staging process where the dev version will be pushed to prod

#### INfra Questions

- please advise on infrastructure design
- please advise on build design'
- please advise on cloud provider
- please advise on database backup
- please advise on monitoring design
- please advise on cicd design
- can I do this using terraform? (I would prefer)

### Future planned services and changes

- there is a critical service which is called AI service a python container that will have access to the internet, it will be able ot send and recieve requests through langchain to LLM api like openai or vertex or something

- there eventually will be a payment service that conducts payments

- perhaps I will move to kubernetes if I ever grow

### Security Considerations

- every user is issued a jwt token with 30 minutes ttl
- both API and web socket are jwt protected communication
- all internal service networking should be internal including all databases
- only expose https front end through proxy
- the AI service api communication should be protected

#### Security Questions

- should I be doing anything else to protect senstive data?
- password protecting databases although its internal?
- roles based protection even though I am the only one using it?
- will this pass an external audit?


# TODO
- build react app
- fix networking
- fix all broken containers
- purchase domain
- setup https
- try and build project
- host docker-compose in dockerhub or gitlab?


# Current Docker Compose

```yml
services:
  # Frontend (exposed to internet)
  frontend-service:
    build: ./services/frontend
    container_name: frontend-service
    environment:
      BACKEND_API: http://backend-api:5000
    ports:
      - "3001:3000"        # external port 80 -> container 3000
    depends_on:
      - backend-api
    networks:
      - internal
    restart: unless-stopped

  # Backend API (internal)
  backend-api:
    build: ./services/backend
    container_name: backend-api
    environment:
      MONGO_URI: mongodb://mongo:27017/whatsapp
      KAFKA_BROKER: kafka:9092
      SMTP_HOST: mailhog
      SMTP_PORT: 1025
    ports:
      - "5000:5000"      # API endpoint
    depends_on:
      - mongo
      - kafka
      - whatsapp-service
      - mailhog
    networks:
      - internal
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/health"]
      interval: 10s
      timeout: 5s
      retries: 5

  # MongoDB (internal)
  mongo:
    image: mongo:6
    container_name: mongo
    ports:
      - "27017:27017"    # optional for dev only
    volumes:
      - mongo_data:/data/db
    networks:
      - internal
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "mongo", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5

  kafka:
    image: bitnami/kafka:latest
    container_name: kafka
    ports:
      - "9092:9092"
      - "9093:9093"
    environment:
      KAFKA_CFG_PROCESS_ROLES: broker,controller
      KAFKA_CFG_NODE_ID: 1
      KAFKA_CFG_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_CFG_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_CFG_CONTROLLER_LISTENER_NAMES: CONTROLLER 
      KAFKA_CFG_CONTROLLER_QUORUM_VOTERS: 1@localhost:9093
      ALLOW_PLAINTEXT_LISTENER: "yes"
    networks:
      - internal
    restart: unless-stopped
    volumes:
      - kafka_data:/bitnami/kafka
    healthcheck:
      test: ["CMD", "kafka-broker-api-versions", "--bootstrap-server", "localhost:9092"]
      interval: 10s
      retries: 5
  # WhatsApp Service (internal)
  whatsapp-service:
    build: ./services/whatsapp
    container_name: whatsapp-service
    environment:
      MONGO_URI: mongodb://mongo:27017/whatsapp
      KAFKA_BROKER: kafka:9092
      PORT: 3000
    depends_on:
      - kafka
      - mongo
    ports:
      - "3000:3000"      # internal API, backend calls this
    networks:
      - internal
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 10s
      timeout: 5s
      retries: 5

  # MailHog (for dev SMTP testing)
  mailhog:
    image: mailhog/mailhog:latest
    container_name: mailhog
    ports:
      - "1025:1025"      # SMTP port
      - "8025:8025"      # Web UI for viewing emails
    networks:
      - internal
    restart: unless-stopped

  grafana:
    image: grafana/grafana:latest
    container_name: grafana
    ports:
      - "3002:3000"       # Grafana UI
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    depends_on:
      - loki
    networks:
      - internal
    restart: unless-stopped
    volumes:
      - grafana_data:/var/lib/grafana

  # Loki (log storage)
  loki:
    image: grafana/loki:latest
    container_name: loki
    ports:
      - "3100:3100"       # Loki API
    command: -config.file=/etc/loki/local-config.yaml
    networks:
      - internal
    restart: unless-stopped
    volumes:
      - ./loki-config.yml:/etc/loki/local-config.yaml

  # Promtail (ships logs to Loki)
  promtail:
    image: grafana/promtail:latest
    container_name: promtail
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - /var/log:/var/log
      - ./promtail-config.yml:/etc/promtail/config.yaml
    command: -config.file=/etc/promtail/config.yaml
    networks:
      - internal
    restart: unless-stopped
# Volumes for data persistence
volumes:
  mongo_data:
  grafana_data:
  kafka_data:

# Define internal network
networks:
  internal:
    driver: bridge

```
**CHATGPT RESPONSE**

# Proposed architecture (works for both dev & prod)

- Reverse proxy (Traefik or Caddy) is the only public entrypoint on 80/443.

- All app/services live on an internal Docker network; no ports published in prod.

- Frontend is served by the reverse proxy:

- Dev: React dev server with hot reload (profile dev), proxied internally by Traefik/Caddy.

- Prod: Built static files served by a tiny Nginx (or Caddy) container behind the reverse proxy.

- Backend API + WhatsApp WS + Kafka + Mongo + Mailhog + Grafana/Loki/Promtail: internal only.

- Profiles control what’s up:

- dev: hot reload, dev ports (optional), Mailhog UI, Grafana UI.

- prod: no direct ports except 80/443 on the proxy, TLS enabled, auth on DBs, hardened Kafka.

# Networking model

## Networks:

public: only reverse-proxy attaches here and publishes 80/443.

internal: everything else; no published ports in prod.

Optional observability: Grafana/Loki/Promtail + backend/WS for metrics.

# Browser flow in prod:

https://your-domain → reverse proxy

/ → frontend container (static)

/api/* → internal backend-api (no public port)

/ws/* → internal whatsapp-service (WebSocket), proxied over 443

Grafana/Loki/Promtail not exposed publicly (use VPN or SSO if you need remote access)

Single compose file (with profiles)

# docker compose example:
```yml
version: "3.9"

x-environment-common: &env_common
  TZ: "UTC"

x-restart: &restart_policy
  restart: unless-stopped

x-internal-net: &internal_net
  networks:
    - internal

x-observability-net: &obs_net
  networks:
    - internal
    - observability

x-traefik-labels-https: &traefik_https_labels
  traefik.enable: "true"
  traefik.http.routers.frontend.rule: Host(`your-domain.com`)
  traefik.http.routers.frontend.entrypoints: websecure
  traefik.http.routers.frontend.tls: "true"
  traefik.http.routers.frontend.service: frontend

  traefik.http.services.frontend.loadbalancer.server.port: "80"

  # API route (internal service via proxy, still only 443 exposed)
  traefik.http.routers.api.rule: Host(`your-domain.com`) && PathPrefix(`/api`)
  traefik.http.routers.api.entrypoints: websecure
  traefik.http.routers.api.tls: "true"
  traefik.http.services.api.loadbalancer.server.port: "5000"
  traefik.http.routers.api.middlewares: strip-api
  traefik.http.middlewares.strip-api.stripprefix.prefixes: /api

  # WS route
  traefik.http.routers.ws.rule: Host(`your-domain.com`) && PathPrefix(`/ws`)
  traefik.http.routers.ws.entrypoints: websecure
  traefik.http.routers.ws.tls: "true"
  traefik.http.services.ws.loadbalancer.server.port: "3000"

services:
  reverse-proxy:
    image: traefik:v3.1
    container_name: reverse-proxy
    command:
      - --api.dashboard=false
      - --providers.docker=true
      - --providers.docker.exposedbydefault=false

      # EntryPoints
      - --entrypoints.web.address=:80
      - --entrypoints.websecure.address=:443

      # Redirect HTTP->HTTPS
      - --entrypoints.web.http.redirections.entrypoint.to=websecure
      - --entrypoints.web.http.redirections.entrypoint.scheme=https

      # Let's Encrypt (prod profile only)
      - --certificatesresolvers.le.acme.email=YOUR_EMAIL@EXAMPLE.COM
      - --certificatesresolvers.le.acme.storage=/letsencrypt/acme.json
      - --certificatesresolvers.le.acme.httpchallenge=true
      - --certificatesresolvers.le.acme.httpchallenge.entrypoint=web
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - letsencrypt:/letsencrypt
    environment: *env_common
    <<: *restart_policy
    networks:
      - public
      - internal
    depends_on:
      - frontend
      - backend-api
      - whatsapp-service

    labels:
      <<: *traefik_https_labels
      # Attach cert resolver only in prod
      traefik.http.routers.frontend.tls.certresolver: "le"
      traefik.http.routers.api.tls.certresolver: "le"
      traefik.http.routers.ws.tls.certresolver: "le"

  # Frontend
  # Dev: run React dev server (profile dev)
  frontend-dev:
    profiles: ["dev"]
    build: ./services/frontend
    container_name: frontend-dev
    environment:
      <<: *env_common
      BACKEND_API: http://backend-api:5000
      # React dev server typically runs on 3000
    command: ["npm","run","start"]   # hot reload
    volumes:
      - ./services/frontend:/app
    expose:
      - "3000"
    labels:
      traefik.enable: "true"
      traefik.http.routers.frontend.rule: Host(`your-domain.com`)
      traefik.http.routers.frontend.entrypoints: websecure
      traefik.http.routers.frontend.tls: "true"
      traefik.http.services.frontend.loadbalancer.server.port: "3000"
    <<: *restart_policy
    networks:
      - internal
    depends_on:
      - backend-api

  # Prod: serve built static via nginx (profile prod)
  frontend:
    profiles: ["prod"]
    build:
      context: ./services/frontend
      args:
        - VITE_API_BASE=/api
    container_name: frontend
    environment: *env_common
    # Build stage should put static files in /usr/share/nginx/html
    image: your-repo/frontend:latest
    # If you want single compose build, add a Dockerfile that builds and then FROM nginx:alpine copies /build to /usr/share/nginx/html
    expose:
      - "80"
    labels:
      <<: *traefik_https_labels
      traefik.http.routers.frontend.tls.certresolver: "le"
    <<: *restart_policy
    networks:
      - internal
    depends_on:
      - backend-api

  backend-api:
    build: ./services/backend
    container_name: backend-api
    environment:
      <<: *env_common
      MONGO_URI: mongodb://appuser:${MONGO_APP_PWD}@mongo:27017/whatsapp?authSource=admin
      KAFKA_BROKER: kafka:9092
      SMTP_HOST: mailhog
      SMTP_PORT: 1025
      JWT_AUDIENCE: your-domain.com
      JWT_ISSUER: your-domain.com
    expose:
      - "5000"
    depends_on:
      - mongo
      - kafka
      - whatsapp-service
      - mailhog
    <<: *restart_policy
    networks:
      - internal
    healthcheck:
      test: ["CMD", "curl", "-fsS", "http://localhost:5000/health"]
      interval: 10s
      timeout: 5s
      retries: 5
    # no ports: stays internal only

  whatsapp-service:
    build: ./services/whatsapp
    container_name: whatsapp-service
    environment:
      <<: *env_common
      MONGO_URI: mongodb://appuser:${MONGO_APP_PWD}@mongo:27017/whatsapp?authSource=admin
      KAFKA_BROKER: kafka:9092
      PORT: 3000
    expose:
      - "3000"
    depends_on:
      - kafka
      - mongo
    <<: *restart_policy
    networks:
      - internal
    healthcheck:
      test: ["CMD", "curl", "-fsS", "http://localhost:3000/health"]
      interval: 10s
      timeout: 5s
      retries: 5

  mongo:
    image: mongo:6
    container_name: mongo
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PWD}
    volumes:
      - mongo_data:/data/db
      - ./mongo-init/:/docker-entrypoint-initdb.d:ro # create app user/db
    expose:
      - "27017"
    <<: *restart_policy
    networks:
      - internal
    healthcheck:
      test: ["CMD","mongosh","--quiet","--eval","db.adminCommand('ping').ok"]
      interval: 10s
      timeout: 5s
      retries: 5

  kafka:
    image: bitnami/kafka:3.7
    container_name: kafka
    environment:
      <<: *env_common
      KAFKA_CFG_NODE_ID: 1
      KAFKA_CFG_PROCESS_ROLES: broker,controller
      KAFKA_CFG_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_CFG_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092
      KAFKA_CFG_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_CFG_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093
      ALLOW_PLAINTEXT_LISTENER: "yes"   # dev only; for prod add SASL/ACLs
    volumes:
      - kafka_data:/bitnami/kafka
    expose:
      - "9092"
      - "9093"
    <<: *restart_policy
    networks:
      - internal
    healthcheck:
      test: ["CMD","kafka-broker-api-versions","--bootstrap-server","kafka:9092"]
      interval: 10s
      retries: 5

  # Dev-only SMTP (Mailhog)
  mailhog:
    profiles: ["dev"]
    image: mailhog/mailhog:latest
    container_name: mailhog
    expose:
      - "1025"
      - "8025"
    <<: *restart_policy
    networks:
      - internal

  # Observability
  loki:
    image: grafana/loki:2.9.8
    container_name: loki
    command: -config.file=/etc/loki/local-config.yaml
    volumes:
      - ./loki-config.yml:/etc/loki/local-config.yaml:ro
      - loki_data:/loki
    expose:
      - "3100"
    <<: *restart_policy
    networks:
      - observability

  promtail:
    image: grafana/promtail:2.9.8
    container_name: promtail
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - ./promtail-config.yml:/etc/promtail/config.yml:ro
    command: -config.file=/etc/promtail/config.yml
    <<: *restart_policy
    networks:
      - observability
      - internal

  grafana:
    image: grafana/grafana:10.4.5
    container_name: grafana
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=${GRAFANA_ADMIN_PWD:-admin}
    volumes:
      - grafana_data:/var/lib/grafana
    expose:
      - "3000"
    depends_on:
      - loki
    <<: *restart_policy
    networks:
      - observability

volumes:
  mongo_data:
  kafka_data:
  grafana_data:
  loki_data:
  letsencrypt:

networks:
  public:
    driver: bridge
  internal:
    driver: bridge
  observability:
    driver: bridge

```

# Features

- Traefik as reverse proxy + Let’s Encrypt (HTTP-01) in prod

- rofiles for dev/prod

- Internal-only networking in prod

- Fixed Kafka advertised listeners for internal DNS

- Mongo auth

- Centralized logs (Loki/Promtail/Grafana)

- Replace YOUR_EMAIL@EXAMPLE.COM and your-domain.com.

# Harden Mongo

## Users

mongo-init/init.js example

```js
db = db.getSiblingDB('admin');
db.createUser({
  user: "appuser",
  pwd:  process.env.MONGO_APP_PWD,
  roles: [ { role: "readWrite", db: "whatsapp" } ]
});

```

## Store Secrets

.env
```ini
MONGO_ROOT_PWD=change-me
MONGO_APP_PWD=change-me-too
GRAFANA_ADMIN_PWD=admin
```

## Dev Workflow:

- run only what you need
- use reverse proxy to expose network

```bash
docker compose --profile dev up -d reverse-proxy frontend-dev backend-api whatsapp-service mongo kafka loki promtail grafana mailhog
```

## Prod Workflow

- build 
- tag
- push images in ci

### On vm

```bash
docker compose --profile prod pull
docker compose --profile prod up -d
```

- Only reverse-proxy exposes 80/443. All other services are internal.

# Build Requirments

- **Versioning:** semantic version + git SHA (e.g., v1.4.0+abc1234).

- **Images:**: your-repo/frontend:<version>, your-repo/backend:<version>, your-repo/whatsapp:<version>.

- **prod build:** 
    - frontend: multi-starge dockerfile build, copy to nginx, serve via caddy
    - backend dockerfile

# Cloud Infrustructure MVP

- 1 vm
    - providor
        - aws lightsail
        - hetzner
        - gcp e2-miccro/small
    - route53/ cloud DNS for domain
    - security group / firewall 80/443
    - restricited ip allowlist reverse proxy to access grafana

- terraform
    - vpc/vnet
    -subnet
    - security group
    - vm
    - DNS (Route53)
    - IAM user
    - S3 bucketsw for backup
    - cloud init script

# Backups

- nightly backups using cron
- backup container to S3/Backblaze

## Monitoring + Centralized Logs

- grafana + loki + promtail
- promtail scrapes docker logs and sends them to loki

- Database dump for inspection
    - write a python script to dump into json
    - cp into vm or mount folder

# CICD
- pick github actions, gitlab ci, or whatever

- suggested pipeline
    - Lint, Test
    - build docker images
        - frontend:version_tag -> push to registry
        - ... all of the rest
- Example github actions

```yml
name: ci

on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Set versions
        run: echo "TAG=${GITHUB_SHA::7}" >> $GITHUB_ENV
      - name: Login registry
        run: echo "${{ secrets.REGISTRY_PWD }}" | docker login -u ${{ secrets.REGISTRY_USER }} --password-stdin registry.example.com
      - name: Build & push images
        run: |
          docker build -t registry.example.com/yourapp/frontend:${TAG} services/frontend
          docker push registry.example.com/yourapp/frontend:${TAG}
          docker build -t registry.example.com/yourapp/backend:${TAG} services/backend
          docker push registry.example.com/yourapp/backend:${TAG}
          docker build -t registry.example.com/yourapp/whatsapp:${TAG} services/whatsapp
          docker push registry.example.com/yourapp/whatsapp:${TAG}

  deploy-dev:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.DEV_HOST }}
          username: ${{ secrets.DEV_USER }}
          key: ${{ secrets.DEV_SSH_KEY }}
          script: |
            cd /opt/yourapp
            export TAG=${{ needs.build.outputs.tag }}
            sed -i "s#your-repo/frontend:.*#your-repo/frontend:${TAG}#g" docker-compose.yml
            sed -i "s#your-repo/backend:.*#your-repo/backend:${TAG}#g" docker-compose.yml
            sed -i "s#your-repo/whatsapp:.*#your-repo/whatsapp:${TAG}#g" docker-compose.yml
            docker compose --profile prod pull
            docker compose --profile prod up -d

  promote-prod:
    if: ${{ github.event_name == 'workflow_dispatch' }}
    needs: build
    runs-on: ubuntu-latest
    steps:
      # same as deploy-dev but pointing to prod host
```

# Security Checklist
- **TLS everywhere** (done via Traefik).

- **JWT:**
    - 30-min access token + refresh token (httpOnly, SameSite=strict).
    - Audience/issuer validation, key rotation, short WS auth window.

- **DB hardening:**
    - Enable Mongo auth (done), least-privileged app user, IP restricted (internal only).
    - Consider enabling Kafka ACLs + SASL in prod (move off PLAINTEXT).

- **Secrets management:**
    - Use Docker secrets or env via SSM; never commit secrets.
    - Rotate keys regularly.

- **Network:**
    - Only reverse proxy publishes ports.
    - Add rate limiting + DDoS protections at Traefik (middlewares).
    - CORS: restrict to your domain.

- **Headers:**
    - HSTS, CSP (tighten for React), X-Frame-Options, X-Content-Type-Options.

- **AuthZ:**
    - implement RBAC scaffolding so you pass audits later.

- **AI service:**
    - Egress allowlist to LLM endpoints, 
    - API keys via secrets, 
    - request/response logging with PII scrubbing.

- **Supply chain:**
    - Dependabot/Renovate, image vulnerability scanning (Trivy), SBOM (syft).

- **Backups:**
    - Encrypted at rest; test restores monthly.

- **Audit readiness:**
    - Central logs (Loki) + immutable S3 logs (optional).
    - Document incident response + access controls.