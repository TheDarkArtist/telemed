"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AuthForm } from "@/components/auth/auth-form"
import { useAuth } from "@/hooks/use-auth"

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login")
  const { login, register } = useAuth()
  const router = useRouter()

  const handleSubmit = async (
    username: string,
    password: string,
    role?: "PATIENT" | "DOCTOR"
  ) => {
    if (mode === "login") {
      await login(username, password)
      router.push("/dashboard")
    } else {
      await register(username, password, role!)
      setMode("login")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <AuthForm
        mode={mode}
        onSubmit={handleSubmit}
        onModeChange={() => setMode(mode === "login" ? "register" : "login")}
      />
    </div>
  )
}
