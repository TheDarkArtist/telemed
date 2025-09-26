const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
    this.name = "ApiError"
  }
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  const config: RequestInit = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  }

  try {
    const response = await fetch(url, config)
    const data = await response.json()

    if (!response.ok) {
      throw new ApiError(response.status, data.message || "An error occurred")
    }

    return data
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError(0, "Network error occurred")
  }
}

export const apiClient = {
  register: (username: string, password: string, role: "PATIENT" | "DOCTOR") =>
    apiRequest<{ message: string }>("/register", {
      method: "POST",
      body: JSON.stringify({ username, password, role }),
    }),

  login: (username: string, password: string) =>
    apiRequest<{ token: string; role: "PATIENT" | "DOCTOR"; username: string }>(
      "/login",
      {
        method: "POST",
        body: JSON.stringify({ username, password }),
      }
    ),

  updateStatus: (status: "ONLINE" | "BUSY", token: string) => {
    console.log("Updating status:", { status })
    return apiRequest<{ message: string }>("/doctors/status", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    })
  },

  getOnlineDoctors: (token: string) =>
    apiRequest<{ doctors: Array<{ username: string; status: string }> }>(
      "/doctors/online",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    ),
}
