"use client"

import { useState, useRef, useCallback } from "react"
import type { WebSocketMessage } from "@/types/web-socket-types"

export type CallState = "idle" | "calling" | "receiving" | "in-call" | "ending"

interface UseWebRTCProps {
  sendMessage: (message: WebSocketMessage) => void
  currentUser: string
}

export function useWebRTC({ sendMessage, currentUser }: UseWebRTCProps) {
  const [callState, setCallState] = useState<CallState>("idle")
  const [currentCall, setCurrentCall] = useState<string | null>(null)
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
  const [callError, setCallError] = useState<string | null>(null)

  const peerConnection = useRef<RTCPeerConnection | null>(null)
  const localAudioRef = useRef<HTMLAudioElement | null>(null)
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null)
  const isInitiator = useRef<boolean>(false)

  const createPeerConnection = useCallback(() => {
    const configuration = {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
      ],
    }

    const pc = new RTCPeerConnection(configuration)

    pc.onicecandidate = (event) => {
      if (event.candidate && currentCall) {
        console.log("Sending ICE candidate")
        sendMessage({
          type: "WEBRTC_ICE_CANDIDATE",
          to: currentCall,
          candidate: event.candidate,
        })
      }
    }

    pc.ontrack = (event) => {
      console.log("Received remote track", event.track.kind, event.streams)
      const [stream] = event.streams
      setRemoteStream(stream)

      if (remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = stream
        remoteAudioRef.current.muted = false
        remoteAudioRef.current.volume = 1.0

        remoteAudioRef.current
          .play()
          .then(() => {
            console.log("Remote audio started playing")
          })
          .catch((error) => {
            console.error("Failed to play remote audio:", error)
          })
      }
    }

    pc.onconnectionstatechange = () => {
      console.log("Connection state changed:", pc.connectionState)
      if (pc.connectionState === "connected") {
        setCallState("in-call")
        console.log(
          "WebRTC connection established - audio should be working now"
        )
      } else if (
        ["disconnected", "failed", "closed"].includes(pc.connectionState)
      ) {
        console.log("WebRTC connection lost")
        endCall()
      }
    }

    pc.onsignalingstatechange = () => {
      console.log("Signaling state changed:", pc.signalingState)
    }

    return pc
  }, [sendMessage, currentCall])

  const startCall = useCallback(
    async (targetUser: string) => {
      try {
        console.log(`Starting call with ${targetUser}`)
        setCallError(null)
        setCallState("calling")
        setCurrentCall(targetUser)
        isInitiator.current = true

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        })
        setLocalStream(stream)

        if (localAudioRef.current) {
          localAudioRef.current.srcObject = stream
          localAudioRef.current.muted = true
          localAudioRef.current.volume = 0
          console.log("Local audio stream connected (muted)")
        }

        peerConnection.current = createPeerConnection()

        stream.getTracks().forEach((track) => {
          console.log("Adding local track")
          peerConnection.current?.addTrack(track, stream)
        })

        const offer = await peerConnection.current.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: false,
        })
        await peerConnection.current.setLocalDescription(offer)

        console.log("Sending offer")
        sendMessage({
          type: "WEBRTC_OFFER",
          to: targetUser,
          offer,
        })

        sendMessage({
          type: "CALL_START",
          to: targetUser,
        })
      } catch (error) {
        console.error("Failed to start call:", error)
        setCallError(
          error instanceof Error ? error.message : "Failed to start call"
        )
        setCallState("idle")
        setCurrentCall(null)
        isInitiator.current = false

        if (localStream) {
          localStream.getTracks().forEach((track) => track.stop())
          setLocalStream(null)
        }
      }
    },
    [sendMessage, createPeerConnection, localStream]
  )

  const answerCall = useCallback(
    async (callerUser: string, offer: RTCSessionDescriptionInit) => {
      try {
        console.log(`Answering call from ${callerUser}`)
        setCallError(null)
        setCallState("receiving")
        setCurrentCall(callerUser)
        isInitiator.current = false

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        })
        setLocalStream(stream)

        if (localAudioRef.current) {
          localAudioRef.current.srcObject = stream
          localAudioRef.current.muted = true
          localAudioRef.current.volume = 0
          console.log("Local audio stream connected (muted)")
        }

        peerConnection.current = createPeerConnection()

        stream.getTracks().forEach((track) => {
          console.log("Adding local track for answer")
          peerConnection.current?.addTrack(track, stream)
        })

        console.log("Setting remote description (offer)")
        await peerConnection.current.setRemoteDescription(
          new RTCSessionDescription(offer)
        )

        const answer = await peerConnection.current.createAnswer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: false,
        })
        await peerConnection.current.setLocalDescription(answer)

        console.log("Sending answer")
        sendMessage({
          type: "WEBRTC_ANSWER",
          to: callerUser,
          answer,
        })

        setCallState("in-call")
      } catch (error) {
        console.error("Failed to answer call:", error)
        setCallError(
          error instanceof Error ? error.message : "Failed to answer call"
        )
        endCall()
      }
    },
    [sendMessage, createPeerConnection]
  )

  const handleAnswer = useCallback(
    async (answer: RTCSessionDescriptionInit) => {
      try {
        console.log(
          "Handling answer, current signaling state:",
          peerConnection.current?.signalingState
        )

        if (!peerConnection.current) {
          console.error("No peer connection available")
          return
        }

        if (
          isInitiator.current &&
          peerConnection.current.signalingState === "have-local-offer"
        ) {
          console.log("Setting remote description (answer)")
          await peerConnection.current.setRemoteDescription(
            new RTCSessionDescription(answer)
          )
          setCallState("in-call")
        } else {
          console.warn("Cannot set remote answer - wrong state or role", {
            isInitiator: isInitiator.current,
            signalingState: peerConnection.current.signalingState,
          })
        }
      } catch (error) {
        console.error("Failed to handle answer:", error)
        endCall()
      }
    },
    []
  )

  const handleIceCandidate = useCallback(
    async (candidate: RTCIceCandidateInit) => {
      try {
        console.log("Handling ICE candidate")
        if (
          peerConnection.current &&
          peerConnection.current.remoteDescription
        ) {
          await peerConnection.current.addIceCandidate(
            new RTCIceCandidate(candidate)
          )
        } else {
          console.warn("Cannot add ICE candidate - no remote description yet")
        }
      } catch (error) {
        console.error("Failed to handle ICE candidate:", error)
      }
    },
    []
  )

  const endCall = useCallback(() => {
    console.log("Ending call")
    setCallState("ending")
    setCallError(null)

    if (currentCall) {
      sendMessage({
        type: "CALL_END",
        to: currentCall,
      })
    }

    localStream?.getTracks().forEach((track) => {
      console.log("Stopping local track")
      track.stop()
    })
    setLocalStream(null)
    setRemoteStream(null)

    if (peerConnection.current) {
      peerConnection.current.close()
      peerConnection.current = null
    }

    isInitiator.current = false
    setTimeout(() => {
      setCallState("idle")
      setCurrentCall(null)
    }, 1000)
  }, [currentCall, localStream, sendMessage])

  const rejectCall = useCallback(() => {
    console.log("Rejecting call")
    if (currentCall) {
      sendMessage({
        type: "CALL_END",
        to: currentCall,
      })
    }

    setCallState("idle")
    setCurrentCall(null)
    setCallError(null)
    isInitiator.current = false
  }, [currentCall, sendMessage])

  const clearCallError = useCallback(() => {
    setCallError(null)
  }, [])

  const testAudio = useCallback(() => {
    console.log("Testing audio elements:")
    console.log("Local audio:", localAudioRef.current)
    console.log("Remote audio:", remoteAudioRef.current)
    console.log("Local stream:", localStream)
    console.log("Remote stream:", remoteStream)

    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream
      remoteAudioRef.current
        .play()
        .then(() => {
          console.log("Remote audio test successful")
        })
        .catch((error) => {
          console.error("Remote audio test failed:", error)
        })
    }
  }, [localStream, remoteStream])

  return {
    callState,
    currentCall,
    localStream,
    remoteStream,
    localAudioRef,
    remoteAudioRef,
    callError,
    startCall,
    answerCall,
    handleAnswer,
    handleIceCandidate,
    endCall,
    rejectCall,
    clearCallError,
    testAudio,
  }
}
