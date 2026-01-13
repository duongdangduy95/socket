const { createServer } = require("http")
const { Server } = require("socket.io")

/**
 * HTTP server (Render cần bind PORT)
 * Có health check để Render không kill service
 */
const httpServer = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200)
    return res.end("OK")
  }
})

/**
 * Socket.io server
 * ⚠️ CHỈ CHO PHÉP domain thật
 */
const io = new Server(httpServer, {
  cors: {
    origin: [
      "http://localhost:3000",
      "https://instagram-lite.vercel.app"
    ],
    methods: ["GET", "POST"]
  }
})

io.on("connection", (socket) => {
  console.log("🔌 User connected:", socket.id)

  /**
   * Join room theo conversationId
   * Mỗi chat = 1 room
   */
  socket.on("join_conversation", (conversationId) => {
    if (!conversationId) return
    socket.join(conversationId)
    console.log(`➡️ ${socket.id} joined room ${conversationId}`)
  })

  /**
   * Typing event
   * CHỈ emit cho user trong cùng conversation
   */
  socket.on("typing", ({ conversationId, senderId, senderName }) => {
    if (!conversationId || !senderId) return

    socket.to(conversationId).emit("typing", {
      conversationId,
      senderId,
      senderName
    })
  })

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id)
  })
})

const PORT = process.env.PORT || 4000
httpServer.listen(PORT, () => {
  console.log(`🚀 Socket.io running on port ${PORT}`)
})
