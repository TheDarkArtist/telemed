import http from "http"
import express from "express"
import cors from "cors"
import authRoutes from "./routes/auth.routes"
import doctorRoutes from "./routes/doctor.routes"
import { setupWebSocket } from "./services/websocket.service"

const app = express()
app.use(cors())
app.use(express.json())

app.use("/", authRoutes)
app.use("/doctors", doctorRoutes)

const server = http.createServer(app)

setupWebSocket(server)

const PORT = process.env.PORT || 4000
server.listen(PORT, () => {
  console.log(`[*] Server running on http://localhost:${PORT}`)
  console.log(`[*] WebSocket available at ws://localhost:${PORT}/ws`)
})
