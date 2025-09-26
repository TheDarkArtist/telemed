import { Request, Response } from "express"
import jwt from "jsonwebtoken"
import { authService } from "../services/auth.service"

const JWT_SECRET = process.env.JWT_SECRET || "secret_key"

export const authController = {
  async register(req: Request, res: Response) {
    try {
      const { username, password, role } = req.body
      if (
        !username ||
        !password ||
        !role ||
        !["PATIENT", "DOCTOR"].includes(role)
      ) {
        return res.status(400).json({ message: "Invalid input" })
      }
      await authService.registerUser(username, password, role)
      res.status(201).json({ message: "User registered" })
    } catch (error: any) {
      res.status(409).json({ message: error.message })
    }
  },

  async login(req: Request, res: Response) {
    try {
      const { username, password } = req.body
      const user = await authService.validateUser(username, password)
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" })
      }
      const token = jwt.sign(
        { username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: "8h" }
      )
      res.json({ token, role: user.role, username: user.username })
    } catch (error) {
      res.status(500).json({ message: "Internal server error" })
    }
  },
}
