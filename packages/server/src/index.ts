import { createServer } from 'http'
import { Server } from 'socket.io'
import app from './app.js'
import { env } from './config/env.js'
import { setupPresence } from './socket/handlers/presence.js'

const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:3000',
    credentials: true,
  },
})

setupPresence(io)

httpServer.listen(env.PORT, () => {
  console.log(`🚀 Server running on http://localhost:${env.PORT}`)
  console.log(`📡 API: http://localhost:${env.PORT}/api`)
  console.log(`🔌 Socket.IO ready`)
})
