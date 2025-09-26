"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Card } from "@/components/ui/card"

interface AuthFormProps {
  mode: "login" | "register"
  onSubmit: (
    username: string,
    password: string,
    role?: "PATIENT" | "DOCTOR"
  ) => Promise<void>
  onModeChange: () => void
}

export function AuthForm({ mode, onSubmit, onModeChange }: AuthFormProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"PATIENT" | "DOCTOR">("PATIENT")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !password) return

    setLoading(true)
    setError("")

    try {
      await onSubmit(username, password, mode === "register" ? role : undefined)
    } catch (err: any) {
      setError(err.message || "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {mode === "login" ? "Sign In" : "Create Account"}
        </h1>
        <p className="text-gray-600 mt-2">
          {mode === "login"
            ? "Welcome back!"
            : "Join our telemedicine platform"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your username"
          required
        />

        <PasswordInput
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        {mode === "register" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              I am a:
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="PATIENT"
                  checked={role === "PATIENT"}
                  onChange={(e) =>
                    setRole(e.target.value as "PATIENT" | "DOCTOR")
                  }
                  className="mr-2 text-blue-500 focus:ring-blue-500"
                />
                Patient
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="DOCTOR"
                  checked={role === "DOCTOR"}
                  onChange={(e) =>
                    setRole(e.target.value as "PATIENT" | "DOCTOR")
                  }
                  className="mr-2 text-blue-500 focus:ring-blue-500"
                />
                Doctor
              </label>
            </div>
          </div>
        )}

        {error && (
          <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">
            {error}
          </div>
        )}

        <Button
          variant="primary"
          type="submit"
          className="w-full bg-zinc-950"
          loading={loading}
        >
          {mode === "login" ? "Sign In" : "Create Account"}
        </Button>
      </form>

      <div className="text-center mt-6">
        <button
          type="button"
          onClick={onModeChange}
          className="text-blue-500 hover:text-blue-600 text-sm font-medium cursor-pointer"
        >
          {mode === "login"
            ? "Don't have an account? Sign up"
            : "Already have an account? Sign in"}
        </button>
      </div>
    </Card>
  )
}
