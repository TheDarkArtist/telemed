"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { StatusBadge } from "./status-badge"
import type { UserWithStatus, User } from "@/types"

interface UserListProps {
  users: UserWithStatus[]
  currentUser: User
  onStartChat: (username: string) => void
  onStartCall: (username: string) => void
  getUnreadCount?: (username: string) => number
}

export function UserList({
  users,
  currentUser,
  onStartChat,
  onStartCall,
  getUnreadCount,
}: UserListProps) {
  const doctors = users.filter(
    (user) => user.role === "DOCTOR" && user.username !== currentUser.username
  )
  const patients = users.filter(
    (user) => user.role === "PATIENT" && user.username !== currentUser.username
  )

  const canCall = (user: UserWithStatus) => {
    return user.role === "DOCTOR" && user.status === "ONLINE"
  }

  return (
    <Card>
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Available Doctors
          </h2>
          {doctors.length === 0 ? (
            <p className="text-gray-500 text-sm">No doctors online</p>
          ) : (
            <div className="space-y-2">
              {doctors.map((doctor) => (
                <div
                  key={doctor.username}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-medium text-sm">
                        {doctor.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        Dr. {doctor.username}
                      </p>
                      <StatusBadge status={doctor.status} />
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <div className="relative">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onStartChat(doctor.username)}
                      >
                        Chat
                      </Button>
                      {getUnreadCount && getUnreadCount(doctor.username) > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {getUnreadCount(doctor.username)}
                        </span>
                      )}
                    </div>
                    <Button
                      size="sm"
                      disabled={!canCall(doctor)}
                      onClick={() => onStartCall(doctor.username)}
                    >
                      Call
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {currentUser.role === "DOCTOR" && patients.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              Online Patients
            </h2>
            <div className="space-y-2">
              {patients.map((patient) => (
                <div
                  key={patient.username}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-medium text-sm">
                        {patient.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <p className="font-medium text-gray-900">
                      {patient.username}
                    </p>
                  </div>
                  <div className="relative">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onStartChat(patient.username)}
                    >
                      Chat
                    </Button>
                    {getUnreadCount && getUnreadCount(patient.username) > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {getUnreadCount(patient.username)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
