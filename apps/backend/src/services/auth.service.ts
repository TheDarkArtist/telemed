import bcrypt from "bcryptjs"

interface User {
  username: string
  passwordHash: string
  role: "PATIENT" | "DOCTOR"
}

const users = new Map<string, User>()

export const authService = {
  async registerUser(
    username: string,
    password: string,
    role: "PATIENT" | "DOCTOR"
  ) {
    if (users.has(username)) {
      throw new Error("User already exists")
    }
    const passwordHash = await bcrypt.hash(password, 10)
    const user: User = { username, passwordHash, role }
    users.set(username, user)
    return user
  },

  async validateUser(username: string, password: string) {
    const user = users.get(username)
    if (!user) return null
    const isValid = await bcrypt.compare(password, user.passwordHash)
    return isValid ? user : null
  },
}
