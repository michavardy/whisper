# Use Node.js 20 Alpine as base
FROM node:20-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy source code
COPY . .
# Build the client
RUN npm run build

# Install a lightweight static server
RUN npm install -g serve

# Expose port 3000 (optional, for documentation)
EXPOSE 3000

# Serve the client build
CMD ["serve", "-s", "build/client", "-l", "3000"]
