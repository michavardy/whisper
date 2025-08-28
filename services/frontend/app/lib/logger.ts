// app/lib/logger.ts
type LogLevel = "info" | "warn" | "error" | "debug";

interface LogMeta {
  [key: string]: any;
}

interface LogEntry extends LogMeta {
  level: LogLevel;
  message: string;
  service: string;
  environment: string;
  timestamp: string;
}

/**
 * Logs a structured JSON message.
 * By default, logs to console. Later, can be extended to send to Loki or another backend.
 */
export function logEvent(level: LogLevel, message: string, meta: LogMeta = {}) {
  const log: LogEntry = {
    level,
    message,
    service: "frontend-service",       // change per service: frontend/backend/whatsapp
    environment: import.meta.env.MODE, // "development" | "production"
    timestamp: new Date().toISOString(),
    ...meta,
  };

  console.log(JSON.stringify(log));
}
