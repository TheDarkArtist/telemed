import { Request, Response } from "express"
import { doctorService } from "../services/doctor.service"
import { broadcastUserList } from "../services/websocket.service"

export const doctorController = {
  updateStatus(req: Request, res: Response) {
    const user = req.user
    if (!user || user.role !== "DOCTOR") {
      return res.status(403).json({ message: "Only doctors can update status" })
    }

    const { status } = req.body
    if (!["ONLINE", "BUSY"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" })
    }

    doctorService.setStatus(user.username, status)

    broadcastUserList()

    res.json({ message: "Status updated" })
  },

  getOnlineDoctors(req: Request, res: Response) {
    const doctors = doctorService.getOnlineDoctors()
    res.json({ doctors })
  },
}
