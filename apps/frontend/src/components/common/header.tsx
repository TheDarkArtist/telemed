"use client"

import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/dashboard/status-badge"
import type { User, DoctorStatus } from "@/types"

interface HeaderProps {
  user: User
  status?: DoctorStatus
  onStatusChange?: (status: DoctorStatus) => void
  onLogout: () => void
  isConnected: boolean
  totalUnreadCount?: number
}

export function Header({
  user,
  status,
  onStatusChange,
  onLogout,
  isConnected,
  totalUnreadCount = 0,
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="container flex items-center justify-between h-16">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold text-gray-900">Telemedicine App</h1>
          <div
            className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`}
          />
          <span className="text-sm text-gray-500">
            {isConnected ? "Connected" : "Disconnected"}
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">
              {user.role === "DOCTOR" ? "Dr." : ""} {user.username}
            </span>
            {totalUnreadCount > 0 && (
              <div className="relative">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center text-[10px] font-bold">
                  {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
                </span>
              </div>
            )}
            {user.role === "DOCTOR" && status && (
              <div className="flex items-center space-x-2">
                <StatusBadge status={status} />
                {onStatusChange && (
                  <select
                    value={status}
                    onChange={(e) =>
                      onStatusChange(e.target.value as DoctorStatus)
                    }
                    className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ONLINE">Online</option>
                    <option value="BUSY">Busy</option>
                  </select>
                )}
              </div>
            )}
          </div>
          <Button size="sm" variant="secondary" onClick={onLogout}>
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}
