import { Badge } from "@/components/ui/badge"
import type { DoctorStatus } from "@/types"

interface StatusBadgeProps {
  status: DoctorStatus | "ONLINE"
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const getVariant = (status: string) => {
    switch (status) {
      case "ONLINE":
        return "online" as const
      case "BUSY":
        return "busy" as const
      default:
        return "offline" as const
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "ONLINE":
        return "Online"
      case "BUSY":
        return "In Call"
      case "OFFLINE":
      default:
        return "Offline"
    }
  }

  return <Badge variant={getVariant(status)}>{getStatusText(status)}</Badge>
}
