import { ReactNode } from "react"

interface BadgeProps {
  children: ReactNode
  variant?: "online" | "busy" | "offline"
  className?: string
}

export function Badge({
  children,
  variant = "online",
  className = "",
}: BadgeProps) {
  const variantClasses = {
    online: "bg-success-100 text-success-800",
    busy: "bg-warning-100 text-warning-800",
    offline: "bg-gray-100 text-gray-800",
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
