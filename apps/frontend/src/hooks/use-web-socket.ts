"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import type { UserWithStatus } from "@/types"
import type {
  WebSocketMessage,
  IncomingWebSocketMessage,
  ChatMessage,
} from "@/types/web-socket-types"

const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:4000"

export function useWebSocket(token: string | null) {
  const [isConnected, setIsConnected] = useState(false)
  const [users, setUsers] = useState<UserWithStatus[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [error, setError] = useState<string | null>(null)
  const [lastMessage, setLastMessage] =
    useState<IncomingWebSocketMessage | null>(null)
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermission>("default")

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then((permission) => {
        setNotificationPermission(permission)
      })
    } else if ("Notification" in window) {
      setNotificationPermission(Notification.permission)
    }
  }, [])

  useEffect(() => {
    const savedMessages = localStorage.getItem("chatMessages")
    if (savedMessages) {
      try {
        const parsedMessages = JSON.parse(savedMessages)
        setMessages(parsedMessages)
      } catch (error) {
        console.error("Failed to parse saved messages:", error)
      }
    }
  }, [])

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("chatMessages", JSON.stringify(messages))
    }
  }, [messages])

  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const currentUserRef = useRef<string>("")

  const connect = useCallback(() => {
    if (!token || wsRef.current?.readyState === WebSocket.OPEN) return

    try {
      const ws = new WebSocket(`${WS_BASE_URL}/ws?token=${token}`)
      wsRef.current = ws

      ws.onopen = () => {
        console.log("WebSocket connected")
        setIsConnected(true)
        setError(null)

        sendMessage({ type: "REQUEST_USER_LIST" })
      }

      ws.onmessage = (event) => {
        try {
          const data: IncomingWebSocketMessage = JSON.parse(event.data)
          handleIncomingMessage(data)
          setLastMessage(data)
        } catch (err) {
          console.error("Failed to parse WebSocket message:", err)
        }
      }

      ws.onclose = () => {
        console.log("WebSocket disconnected")
        setIsConnected(false)

        reconnectTimeoutRef.current = setTimeout(connect, 3000)
      }

      ws.onerror = (error) => {
        console.error("WebSocket error:", error)
        setError("Connection error")
      }
    } catch (err) {
      console.error("Failed to connect to WebSocket:", err)
      setError("Failed to connect")
    }
  }, [token])

  const handleIncomingMessage = useCallback(
    (data: IncomingWebSocketMessage) => {
      switch (data.type) {
        case "USER_LIST":
          setUsers(
            data.users.map((user) => ({
              username: user.username,
              role: user.role,
              status: user.status as any,
            }))
          )
          break

        case "CHAT":
          const isOwnMessage = data.from === currentUserRef.current
          const newMessage: ChatMessage = {
            from: data.from,
            to: data.to,
            message: data.message,
            timestamp: data.timestamp,
            isOwn: isOwnMessage,
            isRead: isOwnMessage,
          }

          setMessages((prev) => {
            const messageExists = prev.some(
              (msg) =>
                msg.from === newMessage.from &&
                msg.message === newMessage.message &&
                msg.timestamp === newMessage.timestamp
            )

            if (messageExists) {
              return prev
            }

            return [...prev, newMessage]
          })

          if (!isOwnMessage) {
            setUnreadCounts((prev) => ({
              ...prev,
              [data.from]: (prev[data.from] || 0) + 1,
            }))

            playNotificationSound()
            showBrowserNotification(data.from, data.message)
          }
          break

        case "ERROR":
          setError(data.message)
          break

        case "WEBRTC_OFFER":
        case "WEBRTC_ANSWER":
        case "WEBRTC_ICE_CANDIDATE":
        case "CALL_END":
          break
      }
    },
    []
  )

  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message))
    }
  }, [])

  const sendChatMessage = useCallback(
    (to: string, message: string) => {
      const tempMessage: ChatMessage = {
        from: currentUserRef.current,
        to: to,
        message: message,
        timestamp: new Date().toISOString(),
        isOwn: true,
        isRead: true,
      }

      setMessages((prev) => [...prev, tempMessage])

      sendMessage({ type: "CHAT", to, message })
    },
    [sendMessage]
  )

  const markMessagesAsRead = useCallback((from: string) => {
    setUnreadCounts((prev) => ({
      ...prev,
      [from]: 0,
    }))
  }, [])

  const getUnreadCount = useCallback(
    (username: string) => {
      return unreadCounts[username] || 0
    },
    [unreadCounts]
  )

  const clearAllMessages = useCallback(() => {
    setMessages([])
    localStorage.removeItem("chatMessages")
  }, [])

  const playNotificationSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1)

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.3
      )

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.3)
    } catch (error) {
      console.log("Could not play notification sound:", error)
    }
  }, [])

  const showBrowserNotification = useCallback(
    (from: string, message: string) => {
      if (notificationPermission === "granted" && document.hidden) {
        try {
          const notification = new Notification(`New message from ${from}`, {
            body:
              message.length > 50 ? message.substring(0, 50) + "..." : message,
            icon: "/favicon.ico",
            tag: `chat-${from}`,
            requireInteraction: false,
          })

          setTimeout(() => {
            notification.close()
          }, 5000)
        } catch (error) {
          console.log("Could not show notification:", error)
        }
      }
    },
    [notificationPermission]
  )

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    wsRef.current?.close()
    wsRef.current = null
    setIsConnected(false)
  }, [])

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]))
        currentUserRef.current = payload.username
      } catch {}

      connect()
    }

    return disconnect
  }, [token, connect, disconnect])

  return {
    isConnected,
    users,
    messages,
    error,
    lastMessage,
    sendMessage,
    sendChatMessage,
    markMessagesAsRead,
    getUnreadCount,
    clearAllMessages,
    notificationPermission,
    playNotificationSound,
  }
}
