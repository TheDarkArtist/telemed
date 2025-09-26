export interface User {
  username: string
  role: "PATIENT" | "DOCTOR"
}

export interface AuthUser extends User {
  token: string
}

export interface LoginResponse {
  token: string
  role: "PATIENT" | "DOCTOR"
  username: string
}

export interface ApiError {
  message: string
}

export type DoctorStatus = "ONLINE" | "BUSY" | "OFFLINE"

export interface UserWithStatus extends User {
  status: DoctorStatus | "ONLINE"
}
export type DoctorActiveStatus = "ONLINE" | "BUSY"
