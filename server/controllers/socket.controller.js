import { getDocThroughSocket } from "./doc.controller.js";
import DocumentModel from "../models/documents.model.js";

const roomUsers = {};

export const socketCtrl = (io) => {
  io.on("connection", (socket) => {
    console.log(`🟢 New client connected: ${socket.id}`);
    const userId = socket.id;
    handleConnection(socket, io, userId);

    socket.on("disconnect", () => {
      console.log(`🔴 Client disconnected: ${socket.id}`);
    });
  });
};

const handleConnection = async (socket, io, userId) => {
  socket.on("joinRoom", (data, callback) => {
    try {
      socket.join(data.roomId);

      if (!roomUsers[data.roomId]) {
        roomUsers[data.roomId] = [];
      }

      roomUsers[data.roomId].push({ username: data.username, userId });

      io.to(data.roomId).emit("someoneJoined", {
        username: data.username,
        roomUsers: roomUsers[data.roomId],
      });

      callback({ status: "ok", message: "Joined room successfully" });
    } catch (error) {
      console.error("Error in joinRoom:", error);
      callback("Error joining room");
    }
  });

  socket.on("leaveRoom", (data, callback) => {
    try {
      socket.leave(data.roomId);

      if (roomUsers[data.roomId]) {
        roomUsers[data.roomId] = roomUsers[data.roomId].filter(
          (user) => user.username !== data.username
        );

        io.to(data.roomId).emit("someoneLeft", {
          username: data.username,
          roomUsers: roomUsers[data.roomId],
        });
      }

      callback({ status: "ok", message: "Left room successfully" });
    } catch (error) {
      console.error("Error in leaveRoom:", error);
      callback("Error leaving room");
    }
  });

  socket.on("send-cursor", (data) => {
    socket.to(data.roomId).emit("receive-cursor", {
      username: data.username,
      range: data.range,
    });
  });

  socket.on("send-changes", (data, callback) => {
    try {
      io.to(data.roomId).emit("receive-changes", {
        delta: data.delta,
        username: data.username,
      });
      callback?.({ status: "ok" });
    } catch (error) {
      console.error("Error in send-changes:", error);
      callback("Error sending changes");
    }
  });

  socket.on("get-doc", async (data) => {
    try {
      socket.join(data.docId); // 👈 join the doc room
      const curr_doc = await getDocThroughSocket(data.docId);
      let content = curr_doc?.content || "";
      socket.emit("load-document", content); // 👈 only to requester
    } catch (error) {
      console.error("Error in get-doc:", error);
    }
  });

  socket.on("save-doc", async (data, callback) => {
    try {
      if (!data?.docId || !data?.data) return callback("Invalid data");

      await DocumentModel.findByIdAndUpdate(data.docId.toString(), {
        content: data.data,
      });

      callback({ status: "ok", message: "Document saved" });
    } catch (error) {
      console.error("Error in save-doc:", error);
      callback("Error saving doc");
    }
  });

  socket.on("disconnect", () => {
    try {
      let username;
      let roomId;

      Object.keys(roomUsers).forEach((currentRoomId) => {
        username = roomUsers[currentRoomId].find(
          (user) => user.userId === userId
        )?.username;

        roomUsers[currentRoomId] = roomUsers[currentRoomId].filter(
          (user) => user.userId !== userId
        );

        roomId = currentRoomId;
      });

      if (username && roomId) {
        socket.leave(roomId);
        io.to(roomId).emit("someoneLeft", {
          username,
          roomUsers: roomUsers[roomId],
        });
      }
    } catch (error) {
      console.error("Error in disconnect cleanup:", error);
    }
  });
};
