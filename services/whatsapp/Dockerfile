# Use Node 20 Alpine
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install git (needed by some npm packages)
RUN apk add --no-cache git bash

# Copy package.json and lockfile, install all dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy all source code and tsconfig
COPY . .

# Expose port
EXPOSE 3000

# Run server directly with ts-node (like dev)
CMD ["node", "--loader", "ts-node/esm", "src/server.ts"]
