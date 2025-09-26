import { Server as WebSocketServer } from "ws"
import { IncomingMessage } from "http"
import jwt from "jsonwebtoken"
import WebSocket from "ws"
import { doctorService } from "./doctor.service"

const JWT_SECRET = process.env.JWT_SECRET || "secret_key"

interface ConnectedUser {
  username: string
  role: "PATIENT" | "DOCTOR"
  ws: WebSocket
}

const connectedUsers = new Map<string, ConnectedUser>()

type WSMessage =
  | { type: "CHAT"; to: string; message: string }
  | { type: "WEBRTC_OFFER"; to: string; offer: any }
  | { type: "WEBRTC_ANSWER"; to: string; answer: any }
  | { type: "WEBRTC_ICE_CANDIDATE"; to: string; candidate: any }
  | { type: "CALL_START"; to: string }
  | { type: "CALL_END"; to: string }
  | { type: "REQUEST_USER_LIST" }

export function broadcastUserList() {
  const userList = Array.from(connectedUsers.values()).map(
    ({ username, role }) => {
      const status =
        role === "DOCTOR" ? doctorService.getStatus(username) : "ONLINE"
      return { username, role, status }
    }
  )

  const message = JSON.stringify({
    type: "USER_LIST",
    users: userList,
  })

  connectedUsers.forEach(({ ws }) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message)
    }
  })
}

function sendToUser(username: string, message: any) {
  const user = connectedUsers.get(username)
  if (user && user.ws.readyState === WebSocket.OPEN) {
    user.ws.send(JSON.stringify(message))
    return true
  }
  return false
}

export function setupWebSocket(server: import("http").Server) {
  const wss = new WebSocketServer({
    server,
    path: "/ws",
    verifyClient: (info: {
      req: IncomingMessage
      origin: string
      secure: boolean
    }) => {
      const url = new URL(info.req.url!, `http://${info.req.headers.host}`)
      const token = url.searchParams.get("token")

      if (!token) {
        return false
      }

      try {
        jwt.verify(token, JWT_SECRET)
        return true
      } catch {
        return false
      }
    },
  })

  wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
    const url = new URL(req.url!, `http://${req.headers.host}`)
    const token = url.searchParams.get("token")

    let userData: { username: string; role: "PATIENT" | "DOCTOR" }
    try {
      userData = jwt.verify(token!, JWT_SECRET) as any
    } catch {
      ws.close(1008, "Invalid token")
      return
    }

    const { username, role } = userData

    connectedUsers.set(username, { username, role, ws })

    if (role === "DOCTOR") {
      doctorService.setStatus(username, "ONLINE")
    }

    console.log(`User ${username} (${role}) connected via WebSocket`)

    broadcastUserList()

    ws.on("message", (data: Buffer) => {
      try {
        const message: WSMessage = JSON.parse(data.toString())

        switch (message.type) {
          case "CHAT": {
            const success = sendToUser(message.to, {
              type: "CHAT",
              from: username,
              to: message.to,
              message: message.message,
              timestamp: new Date().toISOString(),
            })
            if (!success) {
              ws.send(
                JSON.stringify({
                  type: "ERROR",
                  message: `User ${message.to} is not online`,
                })
              )
            }
            break
          }

          case "WEBRTC_OFFER": {
            if (role === "PATIENT") {
              const doctorUser = connectedUsers.get(message.to)
              if (doctorUser?.role === "DOCTOR") {
                doctorService.setStatus(message.to, "BUSY")
                broadcastUserList()
              }
            }

            sendToUser(message.to, {
              type: "WEBRTC_OFFER",
              from: username,
              offer: message.offer,
            })
            break
          }

          case "WEBRTC_ANSWER": {
            sendToUser(message.to, {
              type: "WEBRTC_ANSWER",
              from: username,
              answer: message.answer,
            })
            break
          }

          case "WEBRTC_ICE_CANDIDATE": {
            sendToUser(message.to, {
              type: "WEBRTC_ICE_CANDIDATE",
              from: username,
              candidate: message.candidate,
            })
            break
          }

          case "CALL_END": {
            const targetUser = connectedUsers.get(message.to)
            if (targetUser?.role === "DOCTOR") {
              doctorService.setStatus(message.to, "ONLINE")
            } else if (role === "DOCTOR") {
              doctorService.setStatus(username, "ONLINE")
            }

            sendToUser(message.to, {
              type: "CALL_END",
              from: username,
            })

            broadcastUserList()
            break
          }

          case "REQUEST_USER_LIST": {
            const userList = Array.from(connectedUsers.values()).map(
              ({ username: user, role: userRole }) => {
                const status =
                  userRole === "DOCTOR"
                    ? doctorService.getStatus(user)
                    : "ONLINE"
                return { username: user, role: userRole, status }
              }
            )

            ws.send(
              JSON.stringify({
                type: "USER_LIST",
                users: userList,
              })
            )
            break
          }

          default:
            ws.send(
              JSON.stringify({
                type: "ERROR",
                message: "Unknown message type",
              })
            )
        }
      } catch (error) {
        console.error("Error processing WebSocket message:", error)
        ws.send(
          JSON.stringify({
            type: "ERROR",
            message: "Invalid message format",
          })
        )
      }
    })

    ws.on("close", () => {
      connectedUsers.delete(username)

      if (role === "DOCTOR") {
      }

      console.log(`User ${username} disconnected`)
      broadcastUserList()
    })

    ws.on("error", (error) => {
      console.error(`WebSocket error for user ${username}:`, error)
    })
  })

  console.log("WebSocket server initialized on /ws")
  return wss
}
