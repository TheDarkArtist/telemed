"use client"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api-client"
import type { AuthUser } from "@/types"

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedAuth = localStorage.getItem("telemedicine-auth")
    if (storedAuth) {
      try {
        setUser(JSON.parse(storedAuth))
      } catch {
        localStorage.removeItem("telemedicine-auth")
      }
    }
    setLoading(false)
  }, [])

  const login = async (username: string, password: string): Promise<void> => {
    const response = await apiClient.login(username, password)
    const authUser: AuthUser = {
      username: response.username,
      role: response.role,
      token: response.token,
    }

    setUser(authUser)
    localStorage.setItem("telemedicine-auth", JSON.stringify(authUser))
  }

  const register = async (
    username: string,
    password: string,
    role: "PATIENT" | "DOCTOR"
  ): Promise<void> => {
    await apiClient.register(username, password, role)
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("telemedicine-auth")
  }

  return {
    user,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user,
  }
}
