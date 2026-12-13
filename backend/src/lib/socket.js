import { Server } from "socket.io";
import { verifyToken } from "@clerk/express";
import { Message } from "../models/message.model.js";
import { User } from "../models/user.model.js";

const MAX_MESSAGE_LENGTH = 2000;

export const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  //* every socket joins a room named after its Clerk user id, so a user with
  //* several tabs open is reachable through io.to(userId)
  const userActivities = new Map(); //* {userId: activity}
  const activeCalls = new Map(); //* {userId: peerUserId}

  const isOnline = (userId) => (io.sockets.adapter.rooms.get(userId)?.size ?? 0) > 0;

  //* authenticate the socket with the same Clerk session token used for HTTP
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Unauthorized"));
      const payload = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY,
      });
      socket.data.userId = payload.sub;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  const endCall = (userId, notifyPeer = true) => {
    const peerId = activeCalls.get(userId);
    if (!peerId) return;
    activeCalls.delete(userId);
    activeCalls.delete(peerId);
    if (notifyPeer) io.to(peerId).emit("call:ended", { from: userId });
  };

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    const firstConnection = !isOnline(userId);
    socket.join(userId);

    if (firstConnection) {
      userActivities.set(userId, "Idle");
      socket.broadcast.emit("user_connected", userId);
    }

    //* send the list of online users and their activities to the new socket
    socket.emit("users_online", Array.from(userActivities.keys()));
    socket.emit("activities", Array.from(userActivities.entries()));

    socket.on("update_activity", ({ activity } = {}) => {
      if (typeof activity !== "string") return;
      userActivities.set(userId, activity.slice(0, 200));
      io.emit("activity_updated", { userId, activity: userActivities.get(userId) });
    });

    socket.on("send_message", async ({ receiverId, content } = {}) => {
      try {
        const text = typeof content === "string" ? content.trim() : "";
        if (!receiverId || !text) throw new Error("Message cannot be empty");
        if (text.length > MAX_MESSAGE_LENGTH) throw new Error("Message is too long");

        const message = await Message.create({
          senderId: userId,
          receiverId,
          content: text,
        });

        io.to(receiverId).emit("new_message", message);
        //* echo to all of the sender's tabs (including this one)
        io.to(userId).emit("message_sent", message);
      } catch (error) {
        console.error("message_error", error);
        socket.emit("message_error", error.message);
      }
    });

    //* ---------- video call signalling (WebRTC) ----------
    socket.on("call:offer", async ({ to, offer } = {}) => {
      if (!to || !offer) return;
      if (!isOnline(to)) {
        return socket.emit("call:unavailable", { to, reason: "User is offline" });
      }
      if (activeCalls.has(to)) {
        return socket.emit("call:unavailable", { to, reason: "User is on another call" });
      }
      const caller = await User.findOne({ clerkId: userId }).lean().catch(() => null);
      io.to(to).emit("call:incoming", {
        from: userId,
        fromName: caller?.fullName ?? "Someone",
        fromImage: caller?.imageUrl ?? null,
        offer,
      });
    });

    socket.on("call:answer", ({ to, answer } = {}) => {
      if (!to || !answer) return;
      activeCalls.set(userId, to);
      activeCalls.set(to, userId);
      io.to(to).emit("call:answered", { from: userId, answer });
      //* stop the call ringing in this user's other tabs
      socket.to(userId).emit("call:ended", { from: to });
    });

    socket.on("call:ice-candidate", ({ to, candidate } = {}) => {
      if (!to || !candidate) return;
      io.to(to).emit("call:ice-candidate", { from: userId, candidate });
    });

    socket.on("call:reject", ({ to } = {}) => {
      if (!to) return;
      io.to(to).emit("call:rejected", { from: userId });
      socket.to(userId).emit("call:ended", { from: to });
    });

    socket.on("call:end", ({ to } = {}) => {
      if (!to) return;
      if (activeCalls.get(userId) === to) endCall(userId);
      else io.to(to).emit("call:ended", { from: userId }); //* cancelled while ringing
    });

    socket.on("disconnect", () => {
      //* "disconnect" fires after the socket has left its rooms
      if (isOnline(userId)) return;
      endCall(userId);
      userActivities.delete(userId);
      io.emit("user_disconnected", userId);
    });
  });
};
