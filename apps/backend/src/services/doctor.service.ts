const doctorStatus = new Map<string, "ONLINE" | "BUSY">()

export const doctorService = {
  setStatus(username: string, status: "ONLINE" | "BUSY") {
    doctorStatus.set(username, status)
  },

  getStatus(username: string): "ONLINE" | "BUSY" | "OFFLINE" {
    return doctorStatus.get(username) || "OFFLINE"
  },

  getOnlineDoctors() {
    const onlineDoctors: { username: string; status: string }[] = []
    doctorStatus.forEach((status, username) => {
      if (status === "ONLINE") {
        onlineDoctors.push({ username, status })
      }
    })
    return onlineDoctors
  },

  getAllDoctors() {
    const doctors: { username: string; status: string }[] = []
    doctorStatus.forEach((status, username) => {
      doctors.push({ username, status })
    })
    return doctors
  },
}
