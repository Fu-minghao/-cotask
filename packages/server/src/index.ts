import { createServer } from 'http'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import app from './app.js'
import { env } from './config/env.js'
import { setupPresence } from './socket/handlers/presence.js'
import { setupDiscussion } from './socket/handlers/discussion.js'
import { setIo } from './socket/service.js'

const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:3000',
    credentials: true,
  },
})

// JWT authentication middleware for Socket.IO
io.use((socket, next) => {
  const token = socket.handshake.auth.token as string | undefined
  if (!token) {
    return next(new Error('认证失败'))
  }
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as { userId: string }
    socket.data.userId = decoded.userId
    next()
  } catch {
    next(new Error('认证失败'))
  }
})

// Set io instance in socket service for event emission
setIo(io)
setupPresence(io)
setupDiscussion(io)

httpServer.listen(env.PORT, () => {
  console.log(`🚀 Server running on http://localhost:${env.PORT}`)
  console.log(`📡 API: http://localhost:${env.PORT}/api`)
  console.log(`🔌 Socket.IO ready`)
})
