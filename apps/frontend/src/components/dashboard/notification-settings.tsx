"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface NotificationSettingsProps {
  notificationPermission: NotificationPermission
  onTestSound: () => void
}

export function NotificationSettings({
  notificationPermission,
  onTestSound,
}: NotificationSettingsProps) {
  const [isSupported, setIsSupported] = useState(false)

  useEffect(() => {
    setIsSupported("Notification" in window)
  }, [])

  const requestPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission()
      if (permission === "granted") {
        new Notification("Notifications enabled!", {
          body: "You will now receive notifications for new messages.",
          icon: "/favicon.ico",
        })
      }
    }
  }

  if (!isSupported) {
    return (
      <Card className="p-4">
        <div className="text-center text-gray-500">
          <p className="text-sm">Notifications not supported in this browser</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-4">
      <div className="space-y-4">
        <h3 className="font-medium text-gray-900">Notification Settings</h3>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Browser Notifications
              </p>
              <p className="text-xs text-gray-500">
                {notificationPermission === "granted"
                  ? "Enabled - You will receive notifications for new messages"
                  : notificationPermission === "denied"
                    ? "Disabled - Please enable in browser settings"
                    : "Not set - Click to enable notifications"}
              </p>
            </div>
            {notificationPermission !== "granted" && (
              <Button
                size="sm"
                variant="secondary"
                onClick={requestPermission}
                disabled={notificationPermission === "denied"}
              >
                {notificationPermission === "denied" ? "Blocked" : "Enable"}
              </Button>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Sound Notifications
              </p>
              <p className="text-xs text-gray-500">
                Play a sound when new messages arrive
              </p>
            </div>
            <Button size="sm" variant="secondary" onClick={onTestSound}>
              Test Sound
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
