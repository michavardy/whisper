# Use lightweight Node image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy source code first
COPY ./src ./

# Copy package.json (and optionally package-lock.json if you have it)
COPY package.json ./

# Install dependencies
RUN npm install

# Expose the service port
EXPOSE 3000

# Start the app
CMD ["node", "index.js"]
