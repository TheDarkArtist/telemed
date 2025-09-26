"use client"

import { Header } from "@/components/common/header"
import type { User, DoctorStatus } from "@/types"

interface DashboardLayoutProps {
  user: User
  status?: DoctorStatus
  onStatusChange?: (status: DoctorStatus) => void
  onLogout: () => void
  isConnected: boolean
  totalUnreadCount?: number
  children: React.ReactNode
}

export function DashboardLayout({
  user,
  status,
  onStatusChange,
  onLogout,
  isConnected,
  totalUnreadCount = 0,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        user={user}
        status={status}
        onStatusChange={onStatusChange}
        onLogout={onLogout}
        isConnected={isConnected}
        totalUnreadCount={totalUnreadCount}
      />
      <main className="container py-8">{children}</main>
    </div>
  )
}
