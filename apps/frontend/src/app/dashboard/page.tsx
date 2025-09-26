"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { useWebSocket } from "@/hooks/use-web-socket"
import { useWebRTC } from "@/hooks/use-web-rtc"
import { apiClient } from "@/lib/api-client"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { UserList } from "@/components/dashboard/user-list"
import { ChatInterface } from "@/components/dashboard/chat-interface"
import { CallInterface } from "@/components/dashboard/call-interface"
import { NotificationSettings } from "@/components/dashboard/notification-settings"
import { Button } from "@/components/ui/button"
import type { DoctorStatus } from "@/types"

export default function DashboardPage() {
  const router = useRouter()
  const { user, logout, loading: authLoading } = useAuth()
  const {
    isConnected,
    users,
    messages,
    sendChatMessage,
    sendMessage,
    lastMessage,
    getUnreadCount,
    markMessagesAsRead,
    notificationPermission,
    playNotificationSound,
  } = useWebSocket(user?.token || null)

  const {
    callState,
    currentCall,
    localAudioRef,
    remoteAudioRef,
    callError,
    startCall,
    answerCall,
    handleAnswer,
    handleIceCandidate,
    endCall,
    rejectCall,
    testAudio,
  } = useWebRTC({
    sendMessage,
    currentUser: user?.username || "",
  })

  const [doctorStatus, setDoctorStatus] = useState<DoctorStatus>("ONLINE")
  const [activeChat, setActiveChat] = useState<string | null>(null)
  const [statusLoading, setStatusLoading] = useState(false)
  const [showNotificationSettings, setShowNotificationSettings] =
    useState(false)

  const totalUnreadCount = users.reduce((total, user) => {
    return total + (getUnreadCount ? getUnreadCount(user.username) : 0)
  }, 0)
  const [incomingCall, setIncomingCall] = useState<{
    from: string
    offer: any
  } | null>(null)

  const lastProcessedMessage = useRef<string>("")

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user?.role === "DOCTOR" && isConnected && user.token) {
      handleStatusChange("ONLINE")
    }
  }, [user, isConnected])

  useEffect(() => {
    if (!lastMessage) return

    const messageId = `${lastMessage.type}-${JSON.stringify(lastMessage)}`
    if (lastProcessedMessage.current === messageId) return
    lastProcessedMessage.current = messageId

    console.log("Processing WebRTC message:", lastMessage.type)

    switch (lastMessage.type) {
      case "CALL_START":
        console.log("Received call start notification from:", lastMessage.from)

        break

      case "WEBRTC_OFFER":
        console.log("Received call offer from:", lastMessage.from)
        setIncomingCall({
          from: lastMessage.from,
          offer: lastMessage.offer,
        })
        break

      case "WEBRTC_ANSWER":
        console.log("Received call answer from:", lastMessage.from)
        handleAnswer(lastMessage.answer)
        break

      case "WEBRTC_ICE_CANDIDATE":
        console.log("Received ICE candidate from:", lastMessage.from)
        handleIceCandidate(lastMessage.candidate)
        break

      case "CALL_END":
        console.log("Call ended by:", lastMessage.from)
        setIncomingCall(null)
        if (callState !== "idle") {
          endCall()
        }
        break
    }
  }, [lastMessage, handleAnswer, handleIceCandidate, endCall, callState])

  const handleStatusChange = async (newStatus: DoctorStatus) => {
    if (!user?.token || statusLoading) return

    if (newStatus === "OFFLINE") {
      setDoctorStatus(newStatus)
      return
    }

    setStatusLoading(true)
    try {
      await apiClient.updateStatus(newStatus, user.token)
      setDoctorStatus(newStatus)
      console.log(`Status updated to: ${newStatus}`)
    } catch (error: any) {
      console.error("Status update failed:", error)
      alert(`Failed to update status: ${error.message}`)
    } finally {
      setStatusLoading(false)
    }
  }

  const handleStartChat = (username: string) => {
    setActiveChat(username)

    markMessagesAsRead(username)
    console.log(`Started chat with: ${username}`)
  }

  const handleStartCall = async (username: string) => {
    if (callState !== "idle") {
      alert("Already in a call")
      return
    }

    try {
      console.log(`Initiating call to: ${username}`)
      await startCall(username)
    } catch (error) {
      console.error("Call initiation failed:", error)
      const errorMessage =
        error instanceof Error ? error.message : "Failed to start call"
      alert(
        `Failed to start call: ${errorMessage}. Please check microphone permissions.`
      )
    }
  }

  const handleAnswerCall = async () => {
    if (!incomingCall) return

    try {
      console.log(`Answering call from: ${incomingCall.from}`)
      await answerCall(incomingCall.from, incomingCall.offer)
      setIncomingCall(null)
    } catch (error) {
      console.error("Failed to answer call:", error)
      const errorMessage =
        error instanceof Error ? error.message : "Failed to answer call"
      alert(
        `Failed to answer call: ${errorMessage}. Please check microphone permissions.`
      )
      setIncomingCall(null)
    }
  }

  const handleRejectCall = () => {
    if (!incomingCall) return

    console.log(`Rejecting call from: ${incomingCall.from}`)
    rejectCall()
    setIncomingCall(null)
  }

  const handleEndCall = () => {
    console.log("Ending call")
    endCall()
  }

  const handleSendMessage = (to: string, message: string) => {
    sendChatMessage(to, message)
  }

  const handleLogout = () => {
    if (callState !== "idle") {
      endCall()
    }
    logout()
    router.push("/login")
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <DashboardLayout
      user={user}
      status={user.role === "DOCTOR" ? doctorStatus : undefined}
      onStatusChange={user.role === "DOCTOR" ? handleStatusChange : undefined}
      onLogout={handleLogout}
      isConnected={isConnected}
      totalUnreadCount={totalUnreadCount}
    >
      <div className="mb-4 flex justify-between">
        <div className="flex space-x-2">
          <Button size="sm" variant="secondary" onClick={testAudio}>
            Test Audio
          </Button>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowNotificationSettings(!showNotificationSettings)}
        >
          {showNotificationSettings ? "Hide" : "Show"} Notification Settings
        </Button>
      </div>

      {showNotificationSettings && (
        <div className="mb-6">
          <NotificationSettings
            notificationPermission={notificationPermission}
            onTestSound={playNotificationSound}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section>
          <UserList
            users={users}
            currentUser={user}
            onStartChat={handleStartChat}
            onStartCall={handleStartCall}
            getUnreadCount={getUnreadCount}
          />
        </section>

        <section>
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            activeChat={activeChat}
            onSetActiveChat={setActiveChat}
            currentUser={user.username}
          />
        </section>
      </div>

      {(callState !== "idle" || incomingCall) && (
        <CallInterface
          callState={incomingCall ? "receiving" : callState}
          currentCall={incomingCall?.from || currentCall}
          localAudioRef={localAudioRef}
          remoteAudioRef={remoteAudioRef}
          callError={callError}
          onAnswerCall={handleAnswerCall}
          onEndCall={handleEndCall}
          onRejectCall={handleRejectCall}
        />
      )}

      {incomingCall && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 text-center max-w-sm w-full shadow-2xl">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-primary-600 font-bold text-2xl">
                {incomingCall.from.charAt(0).toUpperCase()}
              </span>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Incoming Call
            </h3>

            <p className="text-gray-600 mb-8">
              <span className="font-medium text-gray-900">
                {incomingCall.from}
              </span>{" "}
              is calling you
            </p>

            <div className="flex space-x-4">
              <Button
                variant="danger"
                onClick={handleRejectCall}
                className="flex-1"
                size="lg"
              >
                Decline
              </Button>
              <Button
                onClick={handleAnswerCall}
                className="flex-1 bg-green-500 hover:bg-green-600"
                size="lg"
              >
                Answer
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
