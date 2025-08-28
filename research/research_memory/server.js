import express from "express";
import cors from "cors";
import WebSocketServer from "ws";

const app = express();
const API_PORT = 3013;
app.use(cors());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(API_PORT, () => {
  console.log(`Server running at http://localhost:${API_PORT}`);
});