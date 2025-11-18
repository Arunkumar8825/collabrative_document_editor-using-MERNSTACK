import dotenv from "dotenv";
dotenv.config();

import express from "express";
import http from "http"; // for socket.io
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import path, { dirname } from "path";
import userRouter from "./routes/user.routes.js";
import documentRouter from "./routes/document.routes.js";
import dbConnect from "./utils/dbConnect.js";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;

// ✅ Middleware
app.use(express.json());
app.use(cors());

// ✅ Serve frontend (Vite build in client/dist)
app.use(express.static(path.join(__dirname, "../client/dist")));

// ✅ API Routes
app.use("/api/v1/users", userRouter);
app.use("/api/v1/documents", documentRouter);

// ✅ Catch-all for SPA routing
app.get("/*", (req, res) => {
  res.sendFile(path.join(__dirname, "../client/dist", "index.html"));
});

// ✅ Start server only after DB connects
const startServer = async () => {
  try {
    await dbConnect();

    // 👇 Create HTTP server
    const server = http.createServer(app);

    // ✅ Socket.IO setup
    const io = new Server(server, {
      pingTimeout: 60000,
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        methods: ["GET", "POST"],
      },
    });

    // ✅ WebSocket (Socket.IO) events
    io.on("connection", (socket) => {
      console.log(`🔥 New client connected: ${socket.id}`);

      // Example: join a document room
      socket.on("join-document", (docId) => {
        socket.join(docId);
        console.log(`📄 User ${socket.id} joined document ${docId}`);
      });

      // Example: handle text changes
      socket.on("send-changes", ({ docId, delta }) => {
        socket.to(docId).emit("receive-changes", delta);
      });

      // Example: save document request
      socket.on("save-document", ({ docId, data }) => {
        console.log(`💾 Saving doc ${docId}`, data.length);
        // TODO: save to MongoDB
      });

      socket.on("disconnect", () => {
        console.log(`❌ Client disconnected: ${socket.id}`);
      });
    });

    // Start server
    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
