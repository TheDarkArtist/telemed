import express from "express"
import { doctorController } from "../controllers/doctor.controller"
import { authenticateToken } from "../middleware/auth.middleware"
import { validateDoctorStatus } from "../middleware/validation.middleware"

const router = express.Router()

router.post(
  "/status",
  authenticateToken,
  validateDoctorStatus,
  doctorController.updateStatus
)
router.get("/online", authenticateToken, doctorController.getOnlineDoctors)

export default router
