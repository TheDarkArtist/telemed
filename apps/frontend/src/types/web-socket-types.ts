export type WebSocketMessage =
  | { type: "CHAT"; to: string; message: string }
  | { type: "WEBRTC_OFFER"; to: string; offer: any }
  | { type: "WEBRTC_ANSWER"; to: string; answer: any }
  | { type: "WEBRTC_ICE_CANDIDATE"; to: string; candidate: any }
  | { type: "CALL_START"; to: string }
  | { type: "CALL_END"; to: string }
  | { type: "REQUEST_USER_LIST" }

export type IncomingWebSocketMessage =
  | {
      type: "USER_LIST"
      users: Array<{
        username: string
        role: "PATIENT" | "DOCTOR"
        status: string
      }>
    }
  | {
      type: "CHAT"
      from: string
      to: string
      message: string
      timestamp: string
    }
  | { type: "CALL_START"; from: string }
  | { type: "WEBRTC_OFFER"; from: string; offer: any }
  | { type: "WEBRTC_ANSWER"; from: string; answer: any }
  | { type: "WEBRTC_ICE_CANDIDATE"; from: string; candidate: any }
  | { type: "CALL_END"; from: string }
  | { type: "ERROR"; message: string }

export interface ChatMessage {
  from: string
  to?: string
  message: string
  timestamp: string
  isOwn: boolean
  isRead?: boolean
}
