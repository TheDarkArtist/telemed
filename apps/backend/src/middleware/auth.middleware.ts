import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "secret_key"

export interface JwtPayload {
  username: string
  role: "PATIENT" | "DOCTOR"
}

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]
  if (!token) return res.status(401).json({ message: "Token missing" })

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err || !decoded)
      return res.status(403).json({ message: "Invalid token" })
    req.user = decoded as JwtPayload
    next()
  })
}
