"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { CallState } from "@/hooks/use-web-rtc"

interface CallInterfaceProps {
  callState: CallState
  currentCall: string | null
  localAudioRef: React.RefObject<HTMLAudioElement | null>
  remoteAudioRef: React.RefObject<HTMLAudioElement | null>
  callError?: string | null
  onAnswerCall: () => void
  onEndCall: () => void
  onRejectCall: () => void
}

export function CallInterface({
  callState,
  currentCall,
  localAudioRef,
  remoteAudioRef,
  callError,
  onAnswerCall,
  onEndCall,
  onRejectCall,
}: CallInterfaceProps) {
  useEffect(() => {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.autoplay = true
      remoteAudioRef.current.muted = false
      remoteAudioRef.current.volume = 1.0

      const playAudio = async () => {
        try {
          await remoteAudioRef.current?.play()
          console.log("Remote audio playing successfully")
        } catch (error) {
          console.error("Failed to play remote audio:", error)
        }
      }

      playAudio()
    }
  }, [remoteAudioRef])

  useEffect(() => {
    if (localAudioRef.current) {
      localAudioRef.current.autoplay = true
      localAudioRef.current.muted = true
      localAudioRef.current.volume = 0

      const playAudio = async () => {
        try {
          await localAudioRef.current?.play()
          console.log("Local audio playing successfully (muted)")
        } catch (error) {
          console.error("Failed to play local audio:", error)
        }
      }

      playAudio()
    }
  }, [localAudioRef])

  if (callState === "idle") {
    return null
  }

  const getCallStateText = () => {
    switch (callState) {
      case "calling":
        return `Calling ${currentCall}...`
      case "receiving":
        return `Incoming call from ${currentCall}`
      case "in-call":
        return `In call with ${currentCall}`
      case "ending":
        return "Ending call..."
      default:
        return ""
    }
  }

  const getCallStateColor = () => {
    switch (callState) {
      case "calling":
      case "ending":
        return "text-yellow-600"
      case "receiving":
        return "text-blue-600"
      case "in-call":
        return "text-green-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <>
      {/* Audio elements for WebRTC streams */}
      <audio
        ref={localAudioRef}
        muted
        autoPlay
        playsInline
        style={{ display: "none" }}
      />
      <audio
        ref={remoteAudioRef}
        autoPlay
        playsInline
        style={{ display: "none" }}
      />

      {/* Call Interface Card */}
      <Card className="fixed bottom-4 right-4 w-80 z-50">
        <div className="text-center">
          <div className="mb-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-blue-600 font-bold text-xl">
                {currentCall?.charAt(0).toUpperCase()}
              </span>
            </div>
            <h3 className={`font-medium ${getCallStateColor()}`}>
              {getCallStateText()}
            </h3>
            {callError && (
              <p className="text-red-500 text-sm mt-2">Error: {callError}</p>
            )}

            {/* Debug info */}
            <div className="text-xs text-gray-500 mt-2 space-y-1">
              <p>
                Local Audio:{" "}
                {localAudioRef.current?.srcObject
                  ? "Connected"
                  : "Not connected"}
              </p>
              <p>
                Remote Audio:{" "}
                {remoteAudioRef.current?.srcObject
                  ? "Connected"
                  : "Not connected"}
              </p>
              <p>Call State: {callState}</p>
            </div>
          </div>

          <div className="flex justify-center space-x-4">
            {callState === "receiving" && (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={onRejectCall}
                  className="bg-red-500 hover:bg-red-600 text-white"
                >
                  Decline
                </Button>
                <Button
                  size="sm"
                  onClick={onAnswerCall}
                  className="bg-green-500 hover:bg-green-600 text-white"
                >
                  Answer
                </Button>
              </>
            )}

            {(callState === "calling" || callState === "in-call") && (
              <Button size="sm" variant="danger" onClick={onEndCall}>
                End Call
              </Button>
            )}

            {callError && (
              <Button size="sm" variant="secondary" onClick={onEndCall}>
                Close
              </Button>
            )}

            {/* Test audio button */}
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                console.log("Audio Debug Info:")
                console.log("Local audio element:", localAudioRef.current)
                console.log("Remote audio element:", remoteAudioRef.current)
                console.log(
                  "Local srcObject:",
                  localAudioRef.current?.srcObject
                )
                console.log(
                  "Remote srcObject:",
                  remoteAudioRef.current?.srcObject
                )
                console.log("Local muted:", localAudioRef.current?.muted)
                console.log("Remote muted:", remoteAudioRef.current?.muted)
                console.log("Local volume:", localAudioRef.current?.volume)
                console.log("Remote volume:", remoteAudioRef.current?.volume)

                if (remoteAudioRef.current) {
                  remoteAudioRef.current
                    .play()
                    .then(() => {
                      console.log("Remote audio test: SUCCESS")
                    })
                    .catch((error) => {
                      console.error("Remote audio test: FAILED", error)
                    })
                }
              }}
            >
              Test Audio
            </Button>
          </div>
        </div>
      </Card>
    </>
  )
}
