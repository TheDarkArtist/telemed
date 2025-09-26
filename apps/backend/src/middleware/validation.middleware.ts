import { Request, Response, NextFunction } from "express"

export function validateRegistration(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { username, password, role } = req.body

  if (!username || typeof username !== "string" || username.length < 3) {
    return res
      .status(400)
      .json({ message: "Username must be at least 3 characters" })
  }

  if (!password || typeof password !== "string" || password.length < 6) {
    return res
      .status(400)
      .json({ message: "Password must be at least 6 characters" })
  }

  if (!role || !["PATIENT", "DOCTOR"].includes(role)) {
    return res.status(400).json({ message: "Role must be PATIENT or DOCTOR" })
  }

  next()
}

export function validateLogin(req: Request, res: Response, next: NextFunction) {
  const { username, password } = req.body

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required" })
  }

  next()
}

export function validateDoctorStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.body || typeof req.body !== "object") {
    return res.status(400).json({ message: "Request body is required" })
  }

  const { status } = req.body

  if (!status || !["ONLINE", "BUSY"].includes(status)) {
    return res.status(400).json({ message: "Status must be ONLINE or BUSY" })
  }

  next()
}
