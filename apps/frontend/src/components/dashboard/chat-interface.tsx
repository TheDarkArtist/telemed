"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import type { ChatMessage } from "@/types/web-socket-types"

interface ChatInterfaceProps {
  messages: ChatMessage[]
  onSendMessage: (to: string, message: string) => void
  activeChat: string | null
  onSetActiveChat: (username: string | null) => void
  currentUser: string
}

export function ChatInterface({
  messages,
  onSendMessage,
  activeChat,
  onSetActiveChat,
  currentUser,
}: ChatInterfaceProps) {
  const [messageText, setMessageText] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!messageText.trim() || !activeChat) return

    onSendMessage(activeChat, messageText.trim())
    setMessageText("")
  }

  const chatMessages = activeChat
    ? messages
        .filter((msg) => {
          const isFromActiveChat = msg.from === activeChat
          const isToActiveChat = msg.to === activeChat
          const isFromCurrentUser = msg.from === currentUser
          const isToCurrentUser = msg.to === currentUser

          return (
            (isFromActiveChat && isToCurrentUser) ||
            (isFromCurrentUser && isToActiveChat) ||
            (isFromActiveChat && !msg.to) ||
            (isFromCurrentUser && !msg.to)
          )
        })
        .sort(
          (a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        )
    : []

  console.log("Chat Debug:", {
    activeChat,
    currentUser,
    totalMessages: messages.length,
    filteredMessages: chatMessages.length,
    messages: messages.map((m) => ({
      from: m.from,
      to: m.to,
      message: m.message.substring(0, 20) + "...",
    })),
  })

  if (!activeChat) {
    return (
      <Card className="h-96 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <p className="text-lg font-medium">No chat selected</p>
          <p className="text-sm">Select a user to start chatting</p>
        </div>
      </Card>
    )
  }

  return (
    <Card padding={false} className="h-96 flex flex-col">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="font-medium text-gray-900">Chat with {activeChat}</h3>
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              console.log("All messages:", messages)
              console.log("Filtered messages:", chatMessages)
            }}
          >
            Debug
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onSetActiveChat(null)}
          >
            Close
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chatMessages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          chatMessages.map((message, index) => {
            const isOwn = message.from === currentUser
            console.log("Rendering message:", {
              from: message.from,
              to: message.to,
              isOwn,
              currentUser,
              activeChat,
              message: message.message.substring(0, 20) + "...",
            })

            return (
              <div
                key={`${message.timestamp}-${index}`}
                className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-xs ${isOwn ? "ml-12" : "mr-12"}`}>
                  {!isOwn && (
                    <p className="text-xs text-gray-500 mb-1 px-1">
                      {message.from}
                    </p>
                  )}

                  <div
                    className={`px-3 py-2 rounded-lg ${
                      isOwn
                        ? "bg-blue-500 text-white rounded-br-sm"
                        : "bg-gray-200 text-gray-900 rounded-bl-sm"
                    }`}
                  >
                    <p className="text-sm break-words">{message.message}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isOwn ? "text-blue-100" : "text-gray-500"
                      }`}
                    >
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-200">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <Input
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder={`Message ${activeChat}...`}
            className="flex-1"
          />
          <Button type="submit" disabled={!messageText.trim()}>
            Send
          </Button>
        </form>
      </div>
    </Card>
  )
}
